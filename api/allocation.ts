import { createClient } from '@supabase/supabase-js'
import { getAddress, isAddress, isHex, verifyMessage } from 'viem'
import { privateKeyToAccount } from 'viem/accounts'
import { connectChain, inspectAllocation } from '../server/blockchain.ts'
import { allocationTypedData, instrumentId, orderKey, ownershipMessage, tokensAbi } from '../src/blockchain/protocol.ts'
import type { Database } from '../src/types/database.types.ts'

const uuidPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i
const authOptions = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
const reply = (body: object, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

export async function allocationRequest(request: Request, env = process.env) {
  if (request.method !== 'POST') return reply({ error: 'Method unavailable.' }, 405)
  const token = request.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1]
  if (!token) return reply({ error: 'Please sign in again.' }, 401)
  try {
    if (Number(request.headers.get('content-length')) > 4096) return reply({ error: 'Invalid request.' }, 400)
    const raw = await request.text()
    if (raw.length > 4096) return reply({ error: 'Invalid request.' }, 400)
    const body: { action?: unknown; id?: unknown; address?: unknown; signature?: unknown; page?: unknown } | null = JSON.parse(raw)
    if (!body) return reply({ error: 'Invalid request.' }, 400)
    const url = env.VITE_SUPABASE_URL
    const key = env.VITE_SUPABASE_PUBLISHABLE_KEY
    if (!url || !key || !env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('CHAIN_CONFIGURATION')
    const userClient = createClient<Database>(url, key, {
      auth: authOptions, global: { headers: { Authorization: `Bearer ${token}` } },
    })
    const { data: { user }, error: authError } = await userClient.auth.getUser(token)
    if (authError || !user) return reply({ error: 'Please sign in again.' }, 401)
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
      if (await client.getChainId() !== network.chainId) throw new Error('CHAIN_CONFIGURATION')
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
      || (body.action !== 'details' && body.action !== 'reserve' && body.action !== 'reconcile')) return reply({ error: 'Invalid request.' }, 400)
    const id = body.id.toLowerCase()
    const { data: purchase, error: purchaseError } = await userClient.from('transactions').select('settlement_mode,status')
      .eq('user_id', user.id).eq('id', id).maybeSingle()
    if (purchaseError) throw purchaseError
    if (purchase?.settlement_mode !== 'blockchain') return reply({ error: 'This test-chain purchase is unavailable.' }, 404)
    if (purchase.status === 'completed' || purchase.status === 'failed' || purchase.status === 'cancelled') return reply({ status: 'closed' })
    const connection = connectChain(env)
    const { client, network } = connection
    if (await client.getChainId() !== network.chainId) throw new Error('CHAIN_CONFIGURATION')
    const message = ownershipMessage(network, new URL(request.url).origin, user.id, id)
    if (body.action === 'details') return reply({ status: 'ready', ...network, message })

    const service = createClient<Database>(url, env.SUPABASE_SERVICE_ROLE_KEY, { auth: authOptions })
    const readAllocation = async () => {
      const result = await userClient.from('blockchain_allocations').select('*').eq('transaction_id', id).maybeSingle()
      if (result.error) throw result.error
      return result.data
    }
    if (body.action === 'reconcile') {
      const allocation = await readAllocation()
      if (!allocation) return reply({ status: 'pending' })
      if (allocation.status !== 'reserved') return reply({ status: 'closed' })
      const result = await inspectAllocation(connection, allocation)
      if (result.status !== 'confirmed' && result.status !== 'expired') return reply(result)
      const { error } = await service.rpc('finish_blockchain_purchase', {
        p_user_id: user.id, p_transaction_id: id,
        ...(result.status === 'confirmed' ? { p_tx_hash: result.hash, p_block_number: result.block } : {}),
      })
      if (error) throw error
      return reply({ status: 'closed' })
    }

    if (typeof body.address !== 'string' || !isAddress(body.address) || typeof body.signature !== 'string'
      || !isHex(body.signature) || body.signature.length !== 132) return reply({ error: 'A valid wallet signature is required.' }, 400)
    const investor = getAddress(body.address)
    const authorized = await verifyMessage({ address: investor, message, signature: body.signature }).catch(() => false)
    if (!authorized) return reply({ error: 'The wallet signature does not match this purchase.' }, 403)
    const issuerKey = env.CHAIN_ISSUER_PRIVATE_KEY
    if (!issuerKey || !/^0x[0-9a-f]{64}$/i.test(issuerKey) || !isHex(issuerKey)) throw new Error('CHAIN_CONFIGURATION')
    const issuer = privateKeyToAccount(issuerKey)
    const target = { abi: tokensAbi, address: network.contract } as const
    const order = await userClient.from('orders').select('equity_id').eq('transaction_id', id).single()
    if (order.error) throw order.error
    const equity = await userClient.from('equities').select('symbol').eq('id', order.data.equity_id).single()
    if (equity.error) throw equity.error
    const instrument = instrumentId(equity.data.symbol)
    const [role, registered, paused, mined] = await Promise.all([
      client.readContract({ ...target, functionName: 'ISSUER_ROLE' }),
      client.readContract({ ...target, functionName: 'instruments', args: [instrument] }),
      client.readContract({ ...target, functionName: 'paused' }),
      client.readContract({ ...target, functionName: 'allocationBlock', args: [orderKey(id)] }),
    ])
    if (mined > 0n) return reply({ status: 'confirming' })
    if (paused) return reply({ error: 'Test-chain issuance is paused. Check again later.' }, 409)
    if (!registered || !await client.readContract({ ...target, functionName: 'hasRole', args: [role, issuer.address] })) throw new Error('CHAIN_CONFIGURATION')
    const reservation = await service.rpc('reserve_blockchain_purchase', {
      p_user_id: user.id, p_transaction_id: id, p_chain_id: network.chainId,
      p_contract: network.contract.toLowerCase(), p_wallet: investor.toLowerCase(),
      p_deadline: Math.floor(Date.now() / 1000) + 1800,
    }).single()
    if (reservation.error) {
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
    const signature = await issuer.signTypedData(allocationTypedData(network, {
      orderId: orderKey(id), investor, instrument, quantity: BigInt(allocation.micro_units), deadline: BigInt(allocation.deadline),
    }))
    return reply({ status: 'authorized', signature, instrument: instrument.toString(), quantity: allocation.micro_units, deadline: allocation.deadline })
  } catch (err) {
    if (err instanceof SyntaxError) return reply({ error: 'Invalid request.' }, 400)
    return reply({ error: 'The test-chain service could not complete the request. Check its status before submitting again.' }, 503)
  }
}

export default { fetch: (request: Request) => allocationRequest(request) }
