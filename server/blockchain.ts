import { createPublicClient, getAddress, http, isAddress, parseAbiItem } from 'viem'
import { hardhat, sepolia } from 'viem/chains'
import type { AllocationNetwork } from '../src/blockchain/protocol.ts'
import { instrumentId, orderKey, tokensAbi } from '../src/blockchain/protocol.ts'
import type { Row } from '../src/types/database.types.ts'

const event = parseAbiItem('event Allocated(bytes16 indexed orderId, address indexed investor, uint256 indexed instrument, uint256 quantity)')

export function connectChain(env: NodeJS.ProcessEnv) {
  const id = Number(env.CHAIN_ID)
  const address = env.CHAIN_CONTRACT_ADDRESS
  const url = env.CHAIN_RPC_URL
  if ((id !== 31337 && id !== 11155111) || !address || !isAddress(address) || !url) throw new Error('CHAIN_CONFIGURATION')
  const network: AllocationNetwork = { chainId: id, contract: getAddress(address) }
  const chain = id === 11155111 ? sepolia : hardhat
  const client = createPublicClient({ chain, transport: http(url, { timeout: 8000, retryCount: 0 }), cacheTime: 0 })
  return { client, network }
}

export async function inspectAllocation(connection: ReturnType<typeof connectChain>, allocation: Row<'blockchain_allocations'>) {
  const { network, client } = connection
  if (network.chainId !== allocation.chain_id || network.contract.toLowerCase() !== allocation.contract_address) throw new Error('CHAIN_CONFIGURATION')
  const orderId = orderKey(allocation.transaction_id)
  const target = { address: network.contract, abi: tokensAbi } as const
  const finalized = await client.getBlock({ blockTag: network.chainId === 11155111 ? 'finalized' : 'latest' })
  const block = await client.readContract({ ...target, functionName: 'allocationBlock', args: [orderId], blockNumber: finalized.number })
  if (block === 0n) {
    if (finalized.timestamp > BigInt(allocation.deadline) && Date.now() / 1000 > allocation.deadline) return { status: 'expired' } as const
    const seen = await client.readContract({ ...target, functionName: 'allocationBlock', args: [orderId] })
    return { status: seen > 0n ? 'confirming' : 'pending' } as const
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
  if (receipt.status !== 'success' || receipt.to?.toLowerCase() !== allocation.contract_address || receipt.from.toLowerCase() !== allocation.wallet_address
    || receipt.blockNumber !== block || receipt.blockHash !== canonical.hash) throw new Error('CHAIN_RECEIPT_MISMATCH')
  return { status: 'confirmed', hash: log.transactionHash, block: Number(block) } as const
}
