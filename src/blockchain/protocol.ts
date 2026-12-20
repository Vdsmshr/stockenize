import { keccak256, parseAbi, stringToHex } from 'viem'
import type { Address, Hex } from 'viem'

export const tokensAbi = parseAbi([
  'function redeem(bytes16 orderId, uint256 instrument, uint256 quantity, uint256 deadline, bytes signature)',
  'function allocate(bytes16 orderId, address investor, uint256 instrument, uint256 quantity, uint256 deadline)',
  'function instruments(uint256) view returns (bool)',
  'function allocationBlock(bytes16) view returns (uint256)',
  'function balanceOf(address account, uint256 id) view returns (uint256)',
  'function ISSUER_ROLE() view returns (bytes32)',
  'function ISSUANCE_VERSION() view returns (uint256)',
  'function hasRole(bytes32 role, address account) view returns (bool)',
  'function paused() view returns (bool)',
  'event Allocated(bytes16 indexed orderId, address indexed investor, uint256 indexed instrument, uint256 quantity)',
])

export type TestChainId = 31337 | 11155111
export interface AllocationNetwork {
  chainId: TestChainId
  contract: Address
}

export const orderKey = (id: string): Hex => `0x${id.replaceAll('-', '')}`
export const instrumentId = (symbol: string) => BigInt(keccak256(stringToHex(symbol)))

export function allocationTypedData(network: AllocationNetwork, message: {
  orderId: Hex; investor: Address; instrument: bigint; quantity: bigint; deadline: bigint
}) {
  return {
    domain: { name: 'Stockenize', version: '1', chainId: network.chainId, verifyingContract: network.contract },
    primaryType: 'Allocation',
    types: { Allocation: [
      { name: 'orderId', type: 'bytes16' }, { name: 'investor', type: 'address' },
      { name: 'instrument', type: 'uint256' }, { name: 'quantity', type: 'uint256' },
      { name: 'deadline', type: 'uint256' },
    ] },
    message,
  } as const
}

export function ownershipMessage(network: AllocationNetwork, origin: string, userId: string, orderId: string,
  wallet: Address, nonce: string, expires: number) {
  return [
    'Stockenize test wallet ownership',
    'This signature authorizes use of this wallet for the specified simulated purchase.',
    `Site: ${origin}`, `Account: ${userId}`, `Order: ${orderId}`,
    `Chain ID: ${network.chainId}`, `Contract: ${network.contract}`, `Wallet: ${wallet}`,
    `Nonce: ${nonce}`, `Expires: ${new Date(expires * 1000).toISOString()}`,
  ].join('\n')
}
