import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { network } from 'hardhat'
import { createPublicClient, createWalletClient, http, verifyMessage } from 'viem'
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts'
import { hardhat } from 'viem/chains'
import { allocationTypedData, instrumentId, orderKey, ownershipMessage } from '../../src/blockchain/protocol.ts'
import { connectChain, inspectAllocation, submitAllocation } from '../../server/blockchain.ts'
import { createTestDatabase } from '../../scripts/database-harness.mjs'

const artifact = JSON.parse(readFileSync('artifacts/StockenizeTokens.json', 'utf8'))

test('local EVM and PostgreSQL reconcile a test purchase once', async t => {
  const chain = await network.createServer('hardhatMainnet', '127.0.0.1', 0)
  const { port } = await chain.listen()
  t.after(() => chain.close())
  const url = `http://127.0.0.1:${port}`
  const wallet = createWalletClient({ chain: hardhat, transport: http(url) })
  const client = createPublicClient({ chain: hardhat, transport: http(url) })
  const [admin, investor, outsider] = await wallet.getAddresses()
  const issuer = privateKeyToAccount(generatePrivateKey())
  const deployment = await wallet.deployContract({ ...artifact, account: admin, args: [admin, issuer.address] })
  const { contractAddress: address } = await client.waitForTransactionReceipt({ hash: deployment })
  assert.ok(address)
  const args = { address, abi: artifact.abi }
  const write = async (account, functionName, params = []) => {
    const { request } = await client.simulateContract({ ...args, account, functionName, args: params })
    const hash = await wallet.writeContract(request)
    return client.waitForTransactionReceipt({ hash })
  }
  const read = (functionName, params) => client.readContract({ ...args, functionName, args: params })
  const chainConnection = connectChain({ CHAIN_ID: '31337', CHAIN_RPC_URL: url, CHAIN_CONTRACT_ADDRESS: address })
  const instrument = instrumentId('BBCA')
  await t.test('registers instruments with uniqueness, validation and admin control', async () => {
    await assert.rejects(write(outsider, 'registerInstrument', ['BBCA']), /AccessControlUnauthorizedAccount/)
    await assert.rejects(write(admin, 'registerInstrument', ['bbca']), /InvalidInstrument/)
    assert.equal((await write(admin, 'registerInstrument', ['BBCA'])).status, 'success')
    await assert.rejects(write(admin, 'registerInstrument', ['BBCA']), /InstrumentAlreadyRegistered/)
    assert.equal(await read('instruments', [instrument]), true)
  })

  const db = await createTestDatabase()
  t.after(() => db.close())
  const user = '10000000-0000-4000-8000-000000000001'
  const otherUser = '10000000-0000-4000-8000-000000000002'
  const become = async (role, uid = user) => db.exec(`reset role; set role ${role}; select set_config('request.jwt.claim.sub','${uid}',false)`)
  const select = async (sql, params = []) => (await db.query(sql, params)).rows[0]
  await db.exec(`insert into auth.users(id) values('${user}'),('${otherUser}');
    update public.investor_profiles set onboarding_completed=true;
    update public.wallets set balance=300000;
    update public.app_settings set value='true' where key='blockchain_enabled';`)
  await become('authenticated')
  const { id } = await select("select id from public.create_reviewed_purchase_order('BBCA',100000,gen_random_uuid(),false,8750,500)")
  const { id: competing } = await select("select id from public.create_purchase_order('BBCA',100000,gen_random_uuid())")
  const deadline = Math.floor(Date.now() / 1000) + 900
  const reserve = (tx, owner = user) => select('select status from public.reserve_blockchain_purchase($1,$2,31337,$3,$4,$5)',
    [owner, tx, address.toLowerCase(), investor.toLowerCase(), deadline])
  let allocation
  await t.test('locks a reviewed quote and reserves cash behind service-only RPCs', async () => {
    await assert.rejects(select("select id from public.create_reviewed_purchase_order('BBCA',100000,gen_random_uuid(),false,1,500)"), /QUOTE_CHANGED/)
    await assert.rejects(select('select public.execute_transaction($1)', [id]), /BLOCKCHAIN_REQUIRED/)
    await assert.rejects(reserve(id), /permission denied/)
    await assert.rejects(select('select public.finish_blockchain_purchase($1,$2)', [user, id]), /permission denied/)
    await become('service_role')
    assert.equal((await reserve(id)).status, 'processing')
    assert.equal((await reserve(id)).status, 'processing')
    await assert.rejects(reserve(competing), /PENDING_BLOCKCHAIN_PURCHASE/)
    await become('authenticated', otherUser)
    assert.equal(await select('select * from public.blockchain_allocations where transaction_id=$1', [id]), undefined)
    const foreign = await select("select id from public.create_purchase_order('BBCA',100000,gen_random_uuid())")
    await become('service_role')
    await assert.rejects(reserve(foreign.id, otherUser), /BLOCKCHAIN_WALLET_ALREADY_LINKED/)
    await become('authenticated')
    allocation = await select('select * from public.blockchain_allocations where transaction_id=$1', [id])
    assert.equal(Number((await select('select balance from public.wallets')).balance), 300000)
    assert.equal((await inspectAllocation(chainConnection, allocation)).status, 'pending')
  })

  let proof
  await t.test('redeems only the authorized fractional quantity and keeps nontransferable supply', async () => {
    const typed = allocationTypedData(chainConnection.network, {
      orderId: orderKey(id), investor, instrument, quantity: BigInt(allocation.micro_units), deadline: BigInt(deadline),
    })
    const voucher = await issuer.signTypedData(typed)
    const params = [typed.message.orderId, instrument, typed.message.quantity, typed.message.deadline, voucher]
    await assert.rejects(write(outsider, 'redeem', params), /InvalidIssuer/)
    await assert.rejects(write(investor, 'redeem', [params[0], instrument, 0n, params[3], voucher]), /InvalidAllocation/)
    await assert.rejects(write(investor, 'redeem', [params[0], instrument, 1n, params[3], voucher]), /InvalidIssuer/)
    await assert.rejects(write(outsider, 'pause'), /AccessControlUnauthorizedAccount/)
    await write(admin, 'pause')
    await assert.rejects(write(investor, 'redeem', params), /EnforcedPause/)
    await write(admin, 'unpause')
    const receipt = await write(investor, 'redeem', params)
    await assert.rejects(write(investor, 'redeem', params), /AlreadyAllocated/)
    await assert.rejects(write(investor, 'safeTransferFrom', [investor, outsider, instrument, 1n, '0x']), /NonTransferable/)
    assert.equal(await read('balanceOf', [investor, instrument]), typed.message.quantity)
    assert.equal(await read('totalSupply', [instrument]), typed.message.quantity)
    proof = await inspectAllocation(chainConnection, allocation)
    assert.deepEqual(proof, { status: 'confirmed', hash: receipt.transactionHash, block: Number(receipt.blockNumber) })
    await assert.rejects(inspectAllocation(chainConnection, { ...allocation, micro_units: 1 }), /CHAIN_EVENT_MISMATCH/)
  })

  await t.test('finalizes once after verification and preserves the reserved quote', async () => {
    await db.exec("reset role; update public.equities set current_price=10000 where symbol='BBCA'")
    await become('service_role')
    for (const _ of [1, 2]) {
      assert.equal((await select('select status from public.finish_blockchain_purchase($1,$2,$3,$4)', [user, id, proof.hash, proof.block])).status, 'completed')
    }
    await become('authenticated')
    assert.equal(Number((await select('select balance from public.wallets')).balance), 199500)
    assert.equal(Number((await select('select count(*) from public.wallet_ledger')).count), 1)
    assert.equal(Number((await select('select quantity from public.holdings')).quantity), 11.428571)
  })

  await t.test('challenge is single-use and issuer-funded settlement survives missing submission metadata', async () => {
    const { id: tx } = await select("select id from public.create_purchase_order('BBCA',50000,gen_random_uuid())")
    const challengeSql = 'select public.create_blockchain_challenge($1,$2) as challenge'
    await assert.rejects(select(challengeSql, [user, tx]), /permission denied/)
    await become('service_role')
    await assert.rejects(select(challengeSql, [otherUser, tx]), /TRANSACTION_UNAVAILABLE/)
    const { challenge } = await select(challengeSql, [user, tx])
    await assert.rejects(select(challengeSql, [user, tx]), /CHALLENGE_RATE_LIMIT/)
    const message = ownershipMessage(chainConnection.network, 'http://localhost:5173', user, tx, investor, challenge.nonce, challenge.expires)
    const signature = await wallet.signMessage({ account: investor, message })
    assert.equal(await verifyMessage({ address: investor, message, signature }), true)
    assert.equal(await verifyMessage({ address: outsider, message, signature }), false)
    const reserveProof = params => select('select status from public.reserve_issuer_purchase($1,$2,31337,$3,$4,$5,$6,$7)', params)
    const params = [user, tx, address.toLowerCase(), investor.toLowerCase(), deadline, challenge.nonce, challenge.expires]
    await assert.rejects(reserveProof([...params.slice(0, 6), challenge.expires - 300]), /INVALID_BLOCKCHAIN_CHALLENGE/)
    assert.equal((await reserveProof(params)).status, 'processing')
    await assert.rejects(reserveProof(params), /INVALID_BLOCKCHAIN_CHALLENGE/)
    const scheduled = () => select('select transaction_id from public.claim_blockchain_reconciliation(31337,$1)', [address.toLowerCase()])
    assert.equal((await scheduled()).transaction_id, tx)
    assert.equal(await scheduled(), undefined)
    const leaseSql = 'select public.claim_blockchain_issuer(31337,$1) as lease'
    const [{ lease }, competingLease] = await Promise.all([select(leaseSql, [issuer.address.toLowerCase()]),
      select(leaseSql, [issuer.address.toLowerCase()])])
    assert.ok(lease)
    assert.equal(competingLease.lease, null)
    await become('authenticated')
    const row = await select('select * from public.blockchain_allocations where transaction_id=$1', [tx])
    assert.equal(row.submitted_tx_hash, null)
    await assert.rejects(write(outsider, 'allocate', [orderKey(tx), investor, instrument, 1n, BigInt(deadline)]), /AccessControlUnauthorizedAccount/)
    await client.request({ method: 'hardhat_setBalance', params: [issuer.address, '0xde0b6b3a7640000'] })
    const before = await client.getBalance({ address: investor })
    const hash = await submitAllocation(chainConnection, row, issuer)
    const receipt = await client.waitForTransactionReceipt({ hash })
    assert.equal(receipt.from.toLowerCase(), issuer.address.toLowerCase())
    assert.equal(await client.getBalance({ address: investor }), before)
    assert.equal(await submitAllocation(chainConnection, row, issuer), undefined)
    const result = await inspectAllocation(chainConnection, row)
    assert.equal(result.status, 'confirmed')
    assert.equal(result.hash, hash)
    await assert.rejects(inspectAllocation(chainConnection, { ...row, wallet_address: outsider.toLowerCase() }), /CHAIN_EVENT_MISMATCH/)
    await assert.rejects(inspectAllocation(chainConnection, { ...row, contract_address: outsider.toLowerCase() }), /CHAIN_CONFIGURATION/)
    await become('service_role')
    const record = () => select('select public.record_issuer_submission($1,$2,$3,$4,$5)', [user, tx, hash, issuer.address.toLowerCase(), lease])
    await record()
    await assert.rejects(record(), /ALLOCATION_UNAVAILABLE/)
    assert.equal((await select(leaseSql, [issuer.address.toLowerCase()])).lease, null)
    assert.equal((await select('select status from public.finish_blockchain_purchase($1,$2,$3,$4)', [user, tx, result.hash, result.block])).status, 'completed')
    await become('authenticated')
    assert.equal((await select('select submitted_tx_hash from public.blockchain_allocations where transaction_id=$1', [tx])).submitted_tx_hash, hash)
    assert.equal(Number((await select('select balance from public.wallets')).balance), 149250)
    assert.equal(Number((await select('select count(*) from public.wallet_ledger')).count), 2)
  })

  await t.test('an expired allocation releases the reservation without debiting', async () => {
    const { id: expires } = await select("select id from public.create_purchase_order('BBCA',50000,gen_random_uuid())")
    await become('service_role')
    assert.equal((await reserve(expires)).status, 'processing')
    await assert.rejects(select('select public.finish_blockchain_purchase($1,$2)', [user, expires]), /INVALID_ALLOCATION_DEADLINE/)
    await db.exec(`reset role; update public.blockchain_allocations set deadline=1 where transaction_id='${expires}';`)
    await become('authenticated')
    const expiring = await select('select * from public.blockchain_allocations where transaction_id=$1', [expires])
    assert.equal(Number((await select('select reserved_balance from public.v_wallet_balances')).reserved_balance), 50250)
    assert.deepEqual(await inspectAllocation(chainConnection, expiring), { status: 'expired' })
    await become('service_role')
    assert.equal((await select('select status from public.finish_blockchain_purchase($1,$2)', [user, expires])).status, 'failed')
    await become('authenticated')
    assert.equal(Number((await select('select available_balance from public.v_wallet_balances')).available_balance), 149250)
    assert.equal(Number((await select('select count(*) from public.wallet_ledger')).count), 2)
  })
})
