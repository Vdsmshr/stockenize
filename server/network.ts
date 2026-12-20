import { hardhat, sepolia } from 'viem/chains'
import { mnemonicToAccount } from 'viem/accounts'

export function testChain(env: NodeJS.ProcessEnv) {
  const url = env.CHAIN_RPC_URL ? new URL(env.CHAIN_RPC_URL) : undefined
  const loopback = url && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  if (env.CHAIN_ID === String(sepolia.id) && url?.protocol === 'https:' && !loopback) {
    return { chain: sepolia, url: url.href }
  }
  if (env.CHAIN_ID === String(hardhat.id) && !env.VERCEL && !env.VERCEL_ENV && loopback
    && (url.protocol === 'http:' || url.protocol === 'https:')) {
    return { chain: hardhat, url: url.href }
  }
  throw new Error('CHAIN_CONFIGURATION')
}

export async function assertChain(client: { getChainId: () => Promise<number> }, expected: 31337 | 11155111) {
  if (await client.getChainId() !== expected) throw new Error('CHAIN_NETWORK_MISMATCH')
}

export function rejectHardhatAccounts(...addresses: string[]) {
  const configured = new Set(addresses.map(address => address.toLowerCase()))
  for (let addressIndex = 0; addressIndex < 20; addressIndex++) {
    const { address } = mnemonicToAccount('test test test test test test test test test test test junk', { addressIndex })
    if (configured.has(address.toLowerCase())) throw new Error('CHAIN_DISPOSABLE_SIGNER')
  }
}
