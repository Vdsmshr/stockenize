import { useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { useAccount } from '../../context/useDemo'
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
  const syncedAt = useAccount().snapshot?.syncedAt
  const [page, setPage] = useState(0)
  const [result, setResult] = useState<Awaited<ReturnType<typeof blockchainBalances>>>()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const token = session?.access_token
  useEffect(() => {
    if (!token || !online) return
    let active = true
    const timer = window.setTimeout(() => {
      setLoading(true)
      void blockchainBalances(token, page).then(next => {
        if (active) { setResult(next); setError('') }
      }).catch(err => {
        if (active) setError(friendlyError(err))
      }).finally(() => {
        if (active) setLoading(false)
      })
    }, 0)
    return () => { active = false; window.clearTimeout(timer) }
  }, [token, page, online, syncedAt])

  return <SurfaceCard>
    <h2 className="text-headline-sm">Test-chain balances</h2>
    {loading && !result && <p role="status">Checking wallet balances...</p>}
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
      <Button size="compact" variant="secondary" disabled={!page || loading} onClick={() => { setPage(page-1) }}>Previous</Button>
      <Button size="compact" variant="secondary" disabled={!result.more || loading} onClick={() => { setPage(page+1) }}>Next</Button>
    </div>}
  </SurfaceCard>
}
