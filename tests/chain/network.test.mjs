import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { resolve } from 'node:path'
import test from 'node:test'
import { pathToFileURL } from 'node:url'
import ts from 'typescript'
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts'
import { deployStockenize } from '../../scripts/deploy-contract.mjs'
import { allocationRequest } from '../../api/allocation.ts'
import { connectChain, inspectAllocation, submitAllocation } from '../../server/blockchain.ts'
import { rejectHardhatAccounts, testChain } from '../../server/network.ts'
import { switchWalletNetwork, walletError } from '../../src/blockchain/browserWallet.ts'
import { connectWallet, issuePurchase } from '../../src/blockchain/wallet.ts'

const address = '0x0000000000000000000000000000000000000001'

test('only Sepolia and loopback Hardhat can be configured', () => {
  assert.throws(() => testChain({ CHAIN_ID: '1', CHAIN_RPC_URL: 'https://example.invalid' }), /CHAIN_CONFIGURATION/)
  assert.throws(() => testChain({ CHAIN_ID: '31337', CHAIN_RPC_URL: 'http://localhost:8545', VERCEL: '1' }), /CHAIN_CONFIGURATION/)
  assert.throws(() => testChain({ CHAIN_ID: '31337', CHAIN_RPC_URL: 'https://example.invalid' }), /CHAIN_CONFIGURATION/)
  assert.throws(() => testChain({ CHAIN_ID: '11155111', CHAIN_RPC_URL: 'http://localhost:8545' }), /CHAIN_CONFIGURATION/)
  assert.equal(testChain({ CHAIN_ID: '11155111', CHAIN_RPC_URL: 'https://example.invalid', VERCEL: '1' }).chain.id, 11155111)
  assert.throws(() => rejectHardhatAccounts('0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266'), /CHAIN_DISPOSABLE_SIGNER/)
})

test('deployment, reads and issuer submission reject an RPC reporting mainnet before writing', async t => {
  const methods = []
  const server = createServer(async (req, res) => {
    let raw = ''
    for await (const chunk of req) raw += chunk
    const { id, method } = JSON.parse(raw)
    methods.push(method)
    res.setHeader('content-type', 'application/json')
    res.end(JSON.stringify({ jsonrpc: '2.0', id, result: '0x1' }))
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  const env = { CHAIN_ID: '31337', CHAIN_RPC_URL: `http://127.0.0.1:${server.address().port}`,
    CHAIN_ISSUER_ADDRESS: address, CHAIN_CONTRACT_ADDRESS: address }
  const allocation = { chain_id: 31337, contract_address: address }
  const connection = connectChain(env)
  await assert.rejects(submitAllocation(connection, allocation, privateKeyToAccount(generatePrivateKey())), /CHAIN_NETWORK_MISMATCH/)
  await assert.rejects(inspectAllocation(connection, allocation), /CHAIN_NETWORK_MISMATCH/)
  await assert.rejects(deployStockenize(env), /CHAIN_NETWORK_MISMATCH/)
  assert.deepEqual(methods, ['eth_chainId', 'eth_chainId', 'eth_chainId'])
})

test('allocation and scheduled reconciliation reject missing credentials before external calls', async () => {
  const url = 'https://example.invalid/api/allocation'
  const client = await allocationRequest(new Request(url, { method: 'POST', body: '{"action":"reserve"}' }), {})
  assert.equal(client.status, 401)
  assert.equal(client.headers.get('cache-control'), 'no-store')
  const schedule = await allocationRequest(new Request(url, { headers: { authorization: 'Bearer incorrect' } }), { CRON_SECRET: 'configured' })
  assert.equal(schedule.status, 401)
})

test('the emitted allocation handler starts as Node ESM', async t => {
  const workspace = process.cwd()
  const output = mkdtempSync(resolve('node_modules/stockenize-api-test-'))
  t.after(() => rmSync(output, { recursive: true, force: true }))
  writeFileSync(resolve(output, 'package.json'), '{"type":"module"}')

  const config = ts.readConfigFile('tsconfig.json', ts.sys.readFile)
  assert.equal(config.error, undefined)
  const { options, errors } = ts.convertCompilerOptionsFromJson(config.config.compilerOptions, workspace)
  assert.deepEqual(errors, [])
  const program = ts.createProgram(['api/allocation.ts'], {
    ...options, target: ts.ScriptTarget.ES2021, module: ts.ModuleKind.NodeNext,
    noCheck: true, rootDir: workspace, outDir: output,
  })
  assert.equal(program.emit().emitSkipped, false)
  const { default: handler } = await import(pathToFileURL(resolve(output, 'api/allocation.js')).href)
  const response = await handler.fetch(new Request('https://example.invalid/api/allocation', { method: 'POST' }))
  assert.equal(response.status, 401)
  assert.deepEqual(await response.json(), { error: 'Please sign in again.' })
})

test('a wallet on mainnet can switch to Sepolia, and an unsupported or rejected switch cannot proceed', async () => {
  let chainId = '0x1'
  let installed = false
  const calls = []
  const provider = { async request({ method, params }) {
    calls.push(method)
    if (method === 'eth_chainId') return chainId
    assert.equal(params[0].chainId, '0xaa36a7')
    if (method === 'wallet_addEthereumChain') {
      assert.deepEqual(params[0].blockExplorerUrls, ['https://sepolia.etherscan.io'])
      installed = true
    } else if (!installed) throw { code: 4902 }
    else chainId = params[0].chainId
  } }
  await assert.rejects(switchWalletNetwork(provider, 1), /network is unavailable/)
  assert.deepEqual(calls, [])
  await switchWalletNetwork(provider, 11155111)
  assert.deepEqual(calls, ['wallet_switchEthereumChain', 'wallet_addEthereumChain', 'wallet_switchEthereumChain', 'eth_chainId'])
  await assert.rejects(switchWalletNetwork({ request: async () => { throw { code: 4001 } } }, 11155111),
    error => walletError(error).includes('declined'))
  await assert.rejects(switchWalletNetwork({ request: async () => '0x1' }, 11155111), /required test network/)
})

test('purchase wallet checks reject unsupported networks and changed accounts before submitting proof', async t => {
  const descriptor = Object.getOwnPropertyDescriptor(navigator, 'onLine')
  Object.defineProperty(navigator, 'onLine', { configurable: true, value: true })
  t.after(() => {
    if (descriptor) Object.defineProperty(navigator, 'onLine', descriptor)
    else Reflect.deleteProperty(navigator, 'onLine')
  })
  let chainId = 1
  let current = address
  let changeAfterSign = false
  const calls = []
  const requests = []
  const proof = `0x${'ab'.repeat(65)}`
  t.mock.method(globalThis, 'fetch', async (_url, init) => {
    const body = JSON.parse(init.body)
    requests.push(body)
    if (body.action === 'details') return Response.json({ chainId, contract: address })
    if (body.action === 'challenge') return Response.json({ message: 'Verify wallet ownership', nonce: 'one-time', expires: 123 })
    return Response.json({ status: 'submitted' })
  })
  const provider = { async request({ method }) {
    calls.push(method)
    if (method === 'eth_chainId') return '0xaa36a7'
    if (method === 'eth_accounts') return [current]
    if (method === 'personal_sign') {
      if (changeAfterSign) current = '0x0000000000000000000000000000000000000002'
      return proof
    }
    assert.fail(`Unexpected wallet operation ${method}`)
  } }
  await assert.rejects(connectWallet(provider, 'test', 'order', true), /purchase is unavailable/)
  assert.deepEqual(calls, [])
  chainId = 11155111
  const connection = await connectWallet(provider, 'test', 'order', true)
  assert.equal(await issuePurchase(connection, 'test', 'order'), 'submitted')
  assert.deepEqual(requests.at(-1), { action: 'reserve', id: 'order', address, signature: proof, nonce: 'one-time', expires: 123 })
  changeAfterSign = true
  await assert.rejects(issuePurchase(connection, 'test', 'order'), /wallet account or network changed/)
  assert.equal(requests.filter(request => request.action === 'reserve').length, 1)
})
