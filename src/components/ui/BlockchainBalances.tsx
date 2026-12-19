import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { useOnline } from '../../hooks/useOnline'
import { blockchainBalances } from '../../services/blockchain-balance.service'
import { friendlyError } from '../../services/errors'
import { Button } from './Button'
import { NoticePanel } from './NoticePanel'
import { SurfaceCard } from './SurfaceCard'

function tokens(value: string) {
  const micro = BigInt(value)
  const whole = (micro / 1000000n).toLocaleString('id-ID')
  const fraction = (micro % 1000000n).toString().padStart(6, '0').replace(/0+$/, '')
  return fraction ? `${whole},${fraction}` : whole
}

export function BlockchainBalances() {
  const { session } = useAuth()
  const online = useOnline()
  const [page, setPage] = useState(0)
  const [result, setResult] = useState<Awaited<ReturnType<typeof blockchainBalances>>>()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function load(next: number) {
    if (!session || loading) return
    setLoading(true)
    setError('')
    try {
      setResult(await blockchainBalances(session.access_token, next))
      setPage(next)
    } catch (err) {
      setError(friendlyError(err))
      setResult(undefined)
    } finally { setLoading(false) }
  }

  return <SurfaceCard>
    <h2 className="text-headline-sm">Test-chain balances</h2>
    <Button className="mt-space-md" variant="secondary" loading={loading} disabled={!online} onClick={() => { void load(0) }}>Check wallet balances</Button>
    {error && <NoticePanel variant="error">{error}</NoticePanel>}
    {result && online && (result.balances.length ? <ul className="mt-space-md flex flex-col gap-space-md">
      {result.balances.map(row => <li key={`${row.chainId}:${row.contract}:${row.wallet}:${row.symbol}`} className="rounded-md bg-surface-container-low p-space-md">
        <strong>{row.symbol} · {tokens(row.settled)} settled</strong>
        <p className="break-all text-body-sm">{row.wallet}</p>
        <p className="mt-space-xs text-body-sm">{row.onChain === null ? 'This contract is archived under the current network configuration.'
          : `${tokens(row.onChain)} on the finalized test chain · ${row.onChain === row.settled ? 'Matches settled purchases' : 'Check pending confirmations in Activity'}`}</p>
      </li>)}
    </ul> : <p className="mt-space-md">No confirmed test-chain purchases yet.</p>)}
    {result && online && (page > 0 || result.more) && <div className="mt-space-md flex gap-space-sm">
      <Button size="compact" variant="secondary" disabled={!page || loading} onClick={() => { void load(page-1) }}>Previous</Button>
      <Button size="compact" variant="secondary" disabled={!result.more || loading} onClick={() => { void load(page+1) }}>Next</Button>
    </div>}
  </SurfaceCard>
}
