import { requireOnline, ServiceError } from './errors'

interface Balance {
  wallet: string
  symbol: string
  chainId: number
  contract: string
  settled: string
  onChain: string | null
}

export async function blockchainBalances(token: string, page: number) {
  requireOnline()
  const response = await fetch('/api/allocation', {
    method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(25000),
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ action: 'balances', page }),
  })
  if (!response.ok) throw new ServiceError('Test-chain balances are unavailable. Try again while online.')
  const result: { balances: Balance[]; more: boolean } = await response.json()
  return result
}
