import { sepolia } from 'viem/chains'
import type { BrowserProvider } from './wallet'
import { ServiceError, friendlyError } from '../services/errors.ts'

export const walletChainId = import.meta.env?.VITE_TEST_CHAIN_ID === '31337' ? 31337 : 11155111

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
  return friendlyError(error)
}

export async function switchWalletNetwork(provider: BrowserProvider, target: 31337 | 11155111) {
  if (target !== walletChainId) throw new ServiceError('This network is unavailable in this build.')
  const chainId = `0x${target.toString(16)}`
  try {
    await provider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId }] })
  } catch (error) {
    if (typeof error !== 'object' || !error || !('code' in error) || error.code !== 4902) throw error
    await provider.request({ method: 'wallet_addEthereumChain', params: [{
      chainId, chainName: target === 11155111 ? 'Ethereum Sepolia' : 'Local Hardhat',
      rpcUrls: target === 11155111 ? [...sepolia.rpcUrls.default.http] : ['http://127.0.0.1:8545'],
      nativeCurrency: { name: target === 11155111 ? 'Sepolia ETH' : 'Ether', symbol: 'ETH', decimals: 18 },
      ...(target === 11155111 ? { blockExplorerUrls: ['https://sepolia.etherscan.io'] } : {}),
    }] })
    await provider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId }] })
  }
  if (Number(await provider.request({ method: 'eth_chainId' })) !== target) {
    throw new ServiceError('Switch to the required test network to continue.')
  }
}
