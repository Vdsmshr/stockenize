import { timingSafeEqual } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import { getAddress, isAddress, isHex, verifyMessage } from 'viem'
import { privateKeyToAccount } from 'viem/accounts'
import { connectChain, inspectAllocation, submitAllocation } from '../server/blockchain.ts'
import { assertChain, rejectHardhatAccounts } from '../server/network.ts'
import { instrumentId, ownershipMessage, tokensAbi } from '../src/blockchain/protocol.ts'
import type { Database, Row } from '../src/types/database.types.ts'

const uuidPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i
const authOptions = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
const reply = (body: object, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

function serviceClient(env: NodeJS.ProcessEnv) {
  if (!env.VITE_SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('CHAIN_CONFIGURATION')
  return createClient<Database>(env.VITE_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: authOptions })
}

async function reconcile(service: ReturnType<typeof serviceClient>, connection: ReturnType<typeof connectChain>,
  allocation: Row<'blockchain_allocations'>) {
  const result = await inspectAllocation(connection, allocation)
  if (result.status !== 'confirmed' && result.status !== 'expired') return result.status
  const { error } = await service.rpc('finish_blockchain_purchase', {
    p_user_id: allocation.user_id, p_transaction_id: allocation.transaction_id,
    ...(result.status === 'confirmed' ? { p_tx_hash: result.hash, p_block_number: result.block } : {}),
  })
  if (error) throw error
  return 'closed'
}

async function reconcileScheduled(request: Request, env: NodeJS.ProcessEnv) {
  const expected = env.CRON_SECRET && Buffer.from(`Bearer ${env.CRON_SECRET}`)
  const supplied = Buffer.from(request.headers.get('authorization') ?? '')
  if (!expected || supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
    return reply({ error: 'Unauthorized.' }, 401)
  }
  const service = serviceClient(env)
  const connection = connectChain(env)
  const { data, error } = await service.rpc('claim_blockchain_reconciliation', {
    p_chain_id: connection.network.chainId, p_contract: connection.network.contract.toLowerCase(),
  })
  if (error) throw error
  const results = await Promise.allSettled(data.map(row => reconcile(service, connection, row)))
  const failed = results.filter(result => result.status === 'rejected').length
  if (failed) console.warn('Stockenize scheduled reconciliation could not verify all reservations', { failed })
  return reply({ checked: data.length, failed }, failed ? 503 : 200)
}

export async function allocationRequest(request: Request, env = process.env) {
  if (request.method === 'GET') {
    try { return await reconcileScheduled(request, env) }
    catch { return reply({ error: 'Scheduled reconciliation unavailable.' }, 503) }
  }
  if (request.method !== 'POST') return reply({ error: 'Method unavailable.' }, 405)
  const token = request.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1]
  if (!token) return reply({ error: 'Please sign in again.' }, 401)
  try {
    if (Number(request.headers.get('content-length')) > 4096) return reply({ error: 'Invalid request.' }, 400)
    const raw = await request.text()
    if (raw.length > 4096) return reply({ error: 'Invalid request.' }, 400)
    const body: { action?: unknown; id?: unknown; address?: unknown; signature?: unknown; nonce?: unknown; expires?: unknown; page?: unknown } | null = JSON.parse(raw)
    if (!body) return reply({ error: 'Invalid request.' }, 400)
    const url = env.VITE_SUPABASE_URL
    const key = env.VITE_SUPABASE_PUBLISHABLE_KEY
    if (!url || !key || !env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('CHAIN_CONFIGURATION')
    const userClient = createClient<Database>(url, key, {
      auth: authOptions, global: { headers: { Authorization: `Bearer ${token}` } },
    })
    const { data: { user }, error: authError } = await userClient.auth.getUser(token)
    if (authError || !user) return reply({ error: 'Please sign in again.' }, 401)
    if (body.action === 'sync') {
      const { data, error } = await userClient.from('blockchain_allocations').select('*')
        .eq('user_id', user.id).eq('status', 'reserved').limit(1).maybeSingle()
      if (error) throw error
      if (!data) return reply({ status: 'idle' })
      return reply({ status: await reconcile(serviceClient(env), connectChain(env), data) })
    }
    if (body.action === 'balances') {
      if (typeof body.page !== 'number' || !Number.isSafeInteger(body.page) || body.page < 0 || body.page > 10000) {
        return reply({ error: 'Invalid page.' }, 400)
      }
      const start = body.page * 10
      const { data, error } = await userClient.from('v_blockchain_balances').select('*').eq('user_id', user.id)
        .order('chain_id').order('contract_address').order('wallet_address').order('symbol').range(start, start+10)
      if (error) throw error
      if (!data.length) return reply({ balances: [], more: false })
      const { client, network } = connectChain(env)
      await assertChain(client, network.chainId)
      const { number: blockNumber } = await client.getBlock({ blockTag: network.chainId === 11155111 ? 'finalized' : 'latest' })
      const balances = await Promise.all(data.slice(0, 10).map(async row => {
        if (!row.wallet_address || !row.symbol || !row.settled_micro_units) throw new Error('INCOMPLETE_ALLOCATION')
        const current = row.chain_id === network.chainId && row.contract_address === network.contract.toLowerCase()
        const onChain = current ? await client.readContract({ abi: tokensAbi, address: network.contract,
          functionName: 'balanceOf', args: [getAddress(row.wallet_address), instrumentId(row.symbol)], blockNumber }) : null
        return { wallet: row.wallet_address, symbol: row.symbol, chainId: row.chain_id, contract: row.contract_address,
          settled: row.settled_micro_units, onChain: onChain?.toString() ?? null }
      }))
      return reply({ balances, more: data.length > 10 })
    }
    if (typeof body.id !== 'string' || !uuidPattern.test(body.id)
      || (body.action !== 'details' && body.action !== 'challenge' && body.action !== 'reserve' && body.action !== 'reconcile')) return reply({ error: 'Invalid request.' }, 400)
    const id = body.id.toLowerCase()
    const { data: purchase, error: purchaseError } = await userClient.from('transactions').select('settlement_mode,status')
      .eq('user_id', user.id).eq('id', id).maybeSingle()
    if (purchaseError) throw purchaseError
    if (purchase?.settlement_mode !== 'blockchain') return reply({ error: 'This test-chain purchase is unavailable.' }, 404)
    if (purchase.status === 'completed' || purchase.status === 'failed' || purchase.status === 'cancelled') return reply({ status: 'closed' })
    const connection = connectChain(env)
    const { client, network } = connection
    await assertChain(client, network.chainId)
    if (body.action === 'details') return reply({ status: 'ready', ...network })

    const service = serviceClient(env)
    const readAllocation = async () => {
      const result = await userClient.from('blockchain_allocations').select('*').eq('transaction_id', id).maybeSingle()
      if (result.error) throw result.error
      return result.data
    }
    if (body.action === 'reconcile') {
      const allocation = await readAllocation()
      if (!allocation) return reply({ status: 'pending' })
      if (allocation.status !== 'reserved') return reply({ status: 'closed' })
      return reply({ status: await reconcile(service, connection, allocation) })
    }

    if (typeof body.address !== 'string' || !isAddress(body.address)) return reply({ error: 'Select a valid wallet.' }, 400)
    const investor = getAddress(body.address)
    const origin = new URL(request.url).origin
    if (body.action === 'challenge') {
      const { data, error } = await service.rpc('create_blockchain_challenge', { p_user_id: user.id, p_transaction_id: id })
      if (error?.message === 'CHALLENGE_RATE_LIMIT') return reply({ error: 'Wait a moment before requesting another signature.' }, 429)
      if (error || !data || typeof data !== 'object' || Array.isArray(data)
        || typeof data.nonce !== 'string' || typeof data.expires !== 'number') throw new Error('CHALLENGE_UNAVAILABLE')
      return reply({ nonce: data.nonce, expires: data.expires,
        message: ownershipMessage(network, origin, user.id, id, investor, data.nonce, data.expires) })
    }
    if (typeof body.signature !== 'string' || !isHex(body.signature) || body.signature.length !== 132
      || typeof body.nonce !== 'string' || !uuidPattern.test(body.nonce) || typeof body.expires !== 'number'
      || !Number.isSafeInteger(body.expires) || body.expires <= Date.now() / 1000 || body.expires > Date.now() / 1000 + 305) {
      return reply({ error: 'Request a fresh wallet signature.' }, 400)
    }
    const message = ownershipMessage(network, origin, user.id, id, investor, body.nonce, body.expires)
    const authorized = await verifyMessage({ address: investor, message, signature: body.signature }).catch(() => false)
    if (!authorized) return reply({ error: 'The wallet signature does not match this purchase.' }, 403)
    const issuerKey = env.CHAIN_ISSUER_PRIVATE_KEY
    if (!issuerKey || !/^0x[0-9a-f]{64}$/i.test(issuerKey) || !isHex(issuerKey)) throw new Error('CHAIN_CONFIGURATION')
    const issuer = privateKeyToAccount(issuerKey)
    if (network.chainId === 11155111) rejectHardhatAccounts(issuer.address)
    const target = { abi: tokensAbi, address: network.contract } as const
    const order = await userClient.from('orders').select('equity_id').eq('transaction_id', id).single()
    if (order.error) throw order.error
    const equity = await userClient.from('equities').select('symbol').eq('id', order.data.equity_id).single()
    if (equity.error) throw equity.error
    const instrument = instrumentId(equity.data.symbol)
    const [role, registered, paused, funded, issuanceVersion] = await Promise.all([
      client.readContract({ ...target, functionName: 'ISSUER_ROLE' }),
      client.readContract({ ...target, functionName: 'instruments', args: [instrument] }),
      client.readContract({ ...target, functionName: 'paused' }),
      client.getBalance({ address: issuer.address }),
      client.readContract({ ...target, functionName: 'ISSUANCE_VERSION' }),
    ])
    if (paused) return reply({ error: 'Test-chain issuance is paused. Check again later.' }, 409)
    if (issuanceVersion !== 2n || !registered || !await client.readContract({ ...target, functionName: 'hasRole', args: [role, issuer.address] })) throw new Error('CHAIN_CONFIGURATION')
    if (!funded) return reply({ error: 'Token issuance is temporarily unavailable.' }, 503)
    const reservation = await service.rpc('reserve_issuer_purchase', {
      p_user_id: user.id, p_transaction_id: id, p_chain_id: network.chainId,
      p_contract: network.contract.toLowerCase(), p_wallet: investor.toLowerCase(),
      p_deadline: Math.floor(Date.now() / 1000) + 1800, p_nonce: body.nonce, p_expires: body.expires,
    }).single()
    if (reservation.error) {
      if (reservation.error.message === 'INVALID_BLOCKCHAIN_CHALLENGE') return reply({ error: 'Request a fresh wallet signature.' }, 409)
      if (reservation.error.message === 'BLOCKCHAIN_WALLET_MISMATCH') return reply({ error: 'Use the wallet already associated with this purchase.' }, 409)
      if (reservation.error.message === 'BLOCKCHAIN_WALLET_ALREADY_LINKED') return reply({ error: 'This wallet is already associated with another Stockenize account on this chain.' }, 409)
      if (reservation.error.message === 'PENDING_BLOCKCHAIN_PURCHASE') return reply({ error: 'Resolve your other test-chain purchase from activity before reserving more cash.' }, 409)
      throw reservation.error
    }
    if (reservation.data.status !== 'processing') return reply({ status: 'closed' })
    const allocation = await readAllocation()
    if (!allocation || allocation.status !== 'reserved') return reply({ status: 'closed' })
    if (Date.now() / 1000 >= allocation.deadline) return reply({ status: 'confirming' })
    if (allocation.wallet_address !== investor.toLowerCase() || allocation.chain_id !== network.chainId
      || allocation.contract_address !== network.contract.toLowerCase() || instrumentId(allocation.symbol) !== instrument) throw new Error('CHAIN_CONFIGURATION')
    if (allocation.submitted_tx_hash) return reply({ status: 'submitted' })
    const issuerAddress = issuer.address.toLowerCase()
    const { data: lease, error: leaseError } = await service.rpc('claim_blockchain_issuer', {
      p_chain_id: network.chainId, p_issuer: issuerAddress,
    })
    if (leaseError) throw leaseError
    if (!lease) return reply({ error: 'The issuer is busy. Check the status before retrying.' }, 429)
    const latest = await readAllocation()
    if (!latest || latest.status !== 'reserved') return reply({ status: 'closed' })
    if (latest.submitted_tx_hash) return reply({ status: 'submitted' })
    const hash = await submitAllocation(connection, latest, issuer)
    if (!hash) return reply({ status: 'confirming' })
    const { error: recordError } = await service.rpc('record_issuer_submission', {
      p_user_id: user.id, p_transaction_id: id, p_hash: hash, p_issuer: issuerAddress, p_lease: lease,
    })
    if (recordError) throw recordError
    return reply({ status: 'submitted' })
  } catch (err) {
    if (err instanceof SyntaxError) return reply({ error: 'Invalid request.' }, 400)
    console.warn('Stockenize allocation request unavailable')
    return reply({ error: 'The test-chain service could not complete the request. Check its status before submitting again.' }, 503)
  }
}

export default { fetch: (request: Request) => allocationRequest(request) }
