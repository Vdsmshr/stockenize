import { createWalletClient, custom, getAddress, isAddress } from 'viem'
import type { EIP1193Provider } from 'viem'
import { hardhat, sepolia } from 'viem/chains'
import type { AllocationNetwork } from './protocol'
import { switchWalletNetwork, walletChainId } from './browserWallet.ts'
import { allocationAction } from '../services/allocation.service.ts'
import { requireOnline, ServiceError } from '../services/errors.ts'

export type BrowserProvider = EIP1193Provider & { removeListener: EIP1193Provider['on'] }

export function injectedProvider(): BrowserProvider | undefined {
  return (window as Window & { ethereum?: BrowserProvider }).ethereum
}

export function walletClient(provider: BrowserProvider, network: AllocationNetwork) {
  return createWalletClient({ chain: network.chainId === 11155111 ? sepolia : hardhat, transport: custom(provider, { retryCount: 0 }) })
}

export async function connectWallet(provider: BrowserProvider, token: string, id: string, previouslyConnected = false) {
  const details = await allocationAction(token, id, 'details')
  if (details.chainId !== walletChainId || !details.contract || !isAddress(details.contract)) throw new ServiceError('This purchase is unavailable. Check its current status.')
  const network = { chainId: details.chainId, contract: getAddress(details.contract) } satisfies AllocationNetwork
  const wallet = walletClient(provider, network)
  const approved = previouslyConnected ? await wallet.getAddresses() : []
  const [address] = approved.length ? approved : await wallet.requestAddresses()
  if (!address) throw new ServiceError('Select a wallet account and try again.')
  if (await wallet.getChainId() !== network.chainId) {
    await switchWalletNetwork(provider, network.chainId)
    if (await wallet.getChainId() !== network.chainId) throw new ServiceError('Select the required test network and reconnect.')
  }
  return { wallet, network, address, provider }
}

export async function issuePurchase(connection: Awaited<ReturnType<typeof connectWallet>>, token: string, id: string) {
  requireOnline()
  const { wallet, network, address } = connection
  async function ensureWallet() {
    const [current] = await wallet.getAddresses()
    if (current !== address || await wallet.getChainId() !== network.chainId) throw new ServiceError('The wallet account or network changed. Reconnect and try again.')
  }
  await ensureWallet()
  const { message, nonce, expires } = await allocationAction(token, id, 'challenge', { address })
  if (!message || !nonce || !expires) throw new ServiceError('The wallet signature request is unavailable.')
  await ensureWallet()
  const signature = await wallet.signMessage({ account: address, message })
  await ensureWallet()
  return (await allocationAction(token, id, 'reserve', { address, signature, nonce, expires })).status
}
