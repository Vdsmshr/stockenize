import { createPublicClient, createWalletClient, getAddress, http, isAddress, parseAbiItem, zeroAddress } from 'viem'
import type { PrivateKeyAccount } from 'viem'
import { assertChain, testChain } from './network.ts'
import type { AllocationNetwork } from '../src/blockchain/protocol.ts'
import { instrumentId, orderKey, tokensAbi } from '../src/blockchain/protocol.ts'
import type { Row } from '../src/types/database.types.ts'

const event = parseAbiItem('event Allocated(bytes16 indexed orderId, address indexed investor, uint256 indexed instrument, uint256 quantity)')

const mint = parseAbiItem('event TransferSingle(address indexed operator, address indexed from, address indexed to, uint256 id, uint256 value)')

export function connectChain(env: NodeJS.ProcessEnv) {
  const { chain, url } = testChain(env)
  const address = env.CHAIN_CONTRACT_ADDRESS
  if (!address || !isAddress(address) || address === zeroAddress) throw new Error('CHAIN_CONFIGURATION')
  const network: AllocationNetwork = { chainId: chain.id, contract: getAddress(address) }
  const transport = http(url, { timeout: 5000, retryCount: 0 })
  const client = createPublicClient({ chain, transport, cacheTime: 0 })
  return { client, network, chain, transport }
}

export async function submitAllocation(connection: ReturnType<typeof connectChain>, allocation: Row<'blockchain_allocations'>, issuer: PrivateKeyAccount) {
  const { network, client, chain, transport } = connection
  if (network.chainId !== allocation.chain_id || network.contract.toLowerCase() !== allocation.contract_address) throw new Error('CHAIN_CONFIGURATION')
  await assertChain(client, network.chainId)
  const orderId = orderKey(allocation.transaction_id)
  const target = { address: network.contract, abi: tokensAbi } as const
  if (await client.readContract({ ...target, functionName: 'allocationBlock', args: [orderId] })) return
  const { request } = await client.simulateContract({
    ...target, account: issuer, functionName: 'allocate',
    args: [orderId, getAddress(allocation.wallet_address), instrumentId(allocation.symbol), BigInt(allocation.micro_units), BigInt(allocation.deadline)],
  })
  await assertChain(client, network.chainId)
  const wallet = createWalletClient({ chain, transport, account: issuer })
  return wallet.writeContract(request)
}

export async function inspectAllocation(connection: ReturnType<typeof connectChain>, allocation: Row<'blockchain_allocations'>) {
  const { network, client } = connection
  if (network.chainId !== allocation.chain_id || network.contract.toLowerCase() !== allocation.contract_address) throw new Error('CHAIN_CONFIGURATION')
  await assertChain(client, network.chainId)
  const orderId = orderKey(allocation.transaction_id)
  const target = { address: network.contract, abi: tokensAbi } as const
  const finalized = await client.getBlock({ blockTag: network.chainId === 11155111 ? 'finalized' : 'latest' })
  const block = await client.readContract({ ...target, functionName: 'allocationBlock', args: [orderId], blockNumber: finalized.number })
  if (block === 0n) {
    if (finalized.timestamp > BigInt(allocation.deadline) && Date.now() / 1000 > allocation.deadline) return { status: 'expired' } as const
    const seen = await client.readContract({ ...target, functionName: 'allocationBlock', args: [orderId] })
    return { status: seen > 0n ? 'confirming' : allocation.submitted_tx_hash ? 'submitted' : 'pending' } as const
  }
  const investor = getAddress(allocation.wallet_address)
  const instrument = instrumentId(allocation.symbol)
  const [logs, canonical] = await Promise.all([
    client.getLogs({ address: network.contract, event, args: { orderId, investor, instrument }, fromBlock: block, toBlock: block, strict: true }),
    client.getBlock({ blockNumber: block }),
  ])
  const log = logs.find(item => !item.removed && item.args.quantity === BigInt(allocation.micro_units) && item.blockHash === canonical.hash)
  if (!log?.transactionHash) throw new Error('CHAIN_EVENT_MISMATCH')
  const receipt = await client.getTransactionReceipt({ hash: log.transactionHash })
  if (receipt.status !== 'success' || receipt.to?.toLowerCase() !== allocation.contract_address
    || receipt.blockNumber !== block || receipt.blockHash !== canonical.hash
    || !receipt.logs.some(item => item.logIndex === log.logIndex && item.address.toLowerCase() === allocation.contract_address
      && item.data === log.data && item.topics.join() === log.topics.join())) throw new Error('CHAIN_RECEIPT_MISMATCH')
  const transfers = await client.getLogs({ address: network.contract, event: mint, args: { from: zeroAddress, to: investor },
    fromBlock: block, toBlock: block, strict: true })
  if (!transfers.some(item => !item.removed && item.blockHash === canonical.hash && item.transactionHash === log.transactionHash
    && item.args.id === instrument && item.args.value === BigInt(allocation.micro_units))) throw new Error('CHAIN_MINT_MISMATCH')
  return { status: 'confirmed', hash: log.transactionHash, block: Number(block) } as const
}
