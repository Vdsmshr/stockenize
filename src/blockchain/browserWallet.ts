import type { BrowserProvider } from './wallet'
import { ServiceError, friendlyError } from '../services/errors'

const key = (userId: string) => `stockenize:wallet-enabled:${userId}`

export function walletPreferred(userId: string) {
  try { return localStorage.getItem(key(userId)) === '1' } catch { return false }
}

export function rememberWallet(userId: string, enabled: boolean) {
  try {
    if (enabled) localStorage.setItem(key(userId), '1')
    else localStorage.removeItem(key(userId))
  } catch { /* storage can be unavailable */ }
}

export function walletError(error: unknown) {
  const code = typeof error === 'object' && error && 'code' in error ? error.code : undefined
  if (code === 4001 || error instanceof Error && /user rejected|user denied/i.test(error.message)) {
    return 'You declined the wallet request. You can try again.'
  }
  if (error instanceof Error && /insufficient funds|gas required exceeds/i.test(error.message)) {
    return 'Your wallet needs test ETH on the selected network for transaction gas.'
  }
  return friendlyError(error)
}

export async function switchWalletNetwork(provider: BrowserProvider, target: 31337 | 11155111) {
  const chainId = `0x${target.toString(16)}`
  try {
    await provider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId }] })
  } catch (error) {
    if (typeof error !== 'object' || !error || !('code' in error) || error.code !== 4902) throw error
    if (target !== 31337) throw new ServiceError('Enable test networks and add Ethereum Sepolia in your wallet, then try again.')
    await provider.request({ method: 'wallet_addEthereumChain', params: [{
      chainId, chainName: 'Local Hardhat', rpcUrls: ['http://127.0.0.1:8545'],
      nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    }] })
    await provider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId }] })
  }
}
