import { createWalletClient, custom, getAddress, isAddress, isHex } from 'viem'
import type { Address, EIP1193Provider, Hex } from 'viem'
import { hardhat, sepolia } from 'viem/chains'
import { orderKey, tokensAbi } from './protocol'
import type { AllocationNetwork } from './protocol'
import { switchWalletNetwork } from './browserWallet'
import { requireOnline, ServiceError } from '../services/errors'

export type BrowserProvider = EIP1193Provider & { removeListener: EIP1193Provider['on'] }

export function injectedProvider(): BrowserProvider | undefined {
  return (window as Window & { ethereum?: BrowserProvider }).ethereum
}

export function walletClient(provider: BrowserProvider, network: AllocationNetwork) {
  return createWalletClient({ chain: network.chainId === 11155111 ? sepolia : hardhat, transport: custom(provider, { retryCount: 0 }) })
}

export async function allocationAction(token: string, id: string, action: 'details' | 'reserve' | 'reconcile',
  proof?: { address: Address; signature: Hex }) {
  requireOnline()
  const response = await fetch('/api/allocation', {
    method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(25000),
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, id, ...proof }),
  })
  const result: { status?: string; error?: string; chainId?: number; contract?: string; message?: string;
    signature?: string; instrument?: string; quantity?: number; deadline?: number } = await response.json().catch(() => ({}))
  if (!response.ok) throw new ServiceError(result.error ?? 'The test-chain service is unavailable. Check the deployment configuration.')
  return result
}

export async function connectWallet(provider: BrowserProvider, token: string, id: string, previouslyConnected = false) {
  const details = await allocationAction(token, id, 'details')
  if ((details.chainId !== 31337 && details.chainId !== 11155111) || !details.contract || !isAddress(details.contract)
    || !details.message) throw new ServiceError('This purchase is unavailable. Check its current status.')
  const network = { chainId: details.chainId, contract: getAddress(details.contract) } satisfies AllocationNetwork
  const wallet = walletClient(provider, network)
  const approved = previouslyConnected ? await wallet.getAddresses() : []
  const [address] = approved.length ? approved : await wallet.requestAddresses()
  if (!address) throw new ServiceError('Select a wallet account and try again.')
  if (await wallet.getChainId() !== network.chainId) {
    await switchWalletNetwork(provider, network.chainId)
    if (await wallet.getChainId() !== network.chainId) throw new ServiceError('Select the required test network and reconnect.')
  }
  return { wallet, network, address, message: details.message }
}

export async function redeemPurchase(connection: Awaited<ReturnType<typeof connectWallet>>, token: string, id: string) {
  requireOnline()
  const { wallet, network, address, message } = connection
  async function ensureWallet() {
    const [current] = await wallet.getAddresses()
    if (current !== address || await wallet.getChainId() !== network.chainId) throw new ServiceError('The wallet account or network changed. Reconnect and try again.')
  }
  await ensureWallet()
  const proof = await wallet.signMessage({ account: address, message })
  await ensureWallet()
  const authorization = await allocationAction(token, id, 'reserve', { address, signature: proof })
  if (authorization.status !== 'authorized') return authorization.status
  if (!authorization.instrument || !Number.isSafeInteger(authorization.quantity) || !authorization.quantity
    || !authorization.deadline || !Number.isSafeInteger(authorization.deadline) || !authorization.signature
    || !isHex(authorization.signature)) throw new ServiceError('The purchase authorization is unavailable.')
  requireOnline()
  await ensureWallet()
  await wallet.writeContract({
    chain: wallet.chain, account: address, address: network.contract, abi: tokensAbi, functionName: 'redeem',
    args: [orderKey(id), BigInt(authorization.instrument), BigInt(authorization.quantity), BigInt(authorization.deadline), authorization.signature],
  })
  return 'submitted'
}
