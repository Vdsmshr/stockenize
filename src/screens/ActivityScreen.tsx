import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DemoPage } from '../components/layout/DemoPage'
import { ActivityRow } from '../components/ui/ActivityRow'
import { Button, NoticePanel } from '../components/ui'
import { PageHeading } from '../components/ui/PageHeading'
import { useAuth } from '../hooks/useAuth'
import { useOnline } from '../hooks/useOnline'
import { useDemo } from '../context/useDemo'
import { operation, transactionService } from '../services/transaction.service'
import { friendlyError } from '../services/errors'
import type { Row } from '../types/database.types'

export function ActivityScreen() {
  const { syncedAt } = useDemo()
  const { session } = useAuth()
  const userId = session!.user.id
  const online = useOnline()
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  const [status, setStatus] = useState('all')
  const [ascending, setAscending] = useState(false)
  const [revision, setRevision] = useState(0)
  const query = `${userId}/${page}/${status}/${ascending}`
  const [result, setResult] = useState<{ query: string; rows: Row<'transactions'>[]; count: number }>()
  const [failure, setFailure] = useState<{ query: string; message: string }>()
  const data = result?.query === query ? result : undefined
  const error = failure?.query === query ? failure.message : undefined

  useEffect(() => {
    if (!online) return
    const controller = new AbortController()
    void transactionService.list(userId, page, status, ascending, controller.signal)
      .then(next => {
        if (controller.signal.aborted) return
        setResult({ ...next, query })
        setFailure(undefined)
      })
      .catch(err => {
        if (!controller.signal.aborted) setFailure({ query, message: friendlyError(err) })
      })
    return () => controller.abort()
  }, [userId, page, status, ascending, query, revision, syncedAt, online])

  return <DemoPage title="Activity" tab="activity">
    <PageHeading title="Activity" description="Review your transactions and investment history." />
    <div className="flex flex-wrap items-center gap-space-md">
      <label className="text-body-md">Status
        <select value={status} onChange={event => { setStatus(event.target.value); setPage(0) }}
          className="ml-space-sm rounded-md bg-surface-container p-space-sm">
          <option value="all">All</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
          <option value="pending">Pending</option>
        </select>
      </label>
      <Button variant="secondary" size="compact" onClick={() => { setAscending(value => !value); setPage(0) }}>
        {ascending ? 'Oldest first' : 'Newest first'}
      </Button>
    </div>
    {error && <NoticePanel variant="error" action={<Button onClick={() => setRevision(value => value + 1)} disabled={!online}>Retry</Button>}>
      {data ? 'Showing the last available transaction history. ' : ''}{error}
    </NoticePanel>}
    {!data && !error && online && <p role="status" className="rounded-lg bg-surface-container p-space-lg">Loading transactions…</p>}
    {data?.rows.map(row => <ActivityRow key={row.id} order={operation(row)} onOpen={() => navigate(`/transactions/${row.id}`)} />)}
    {data && !data.rows.length && <NoticePanel title="No transactions">Transactions matching your filters will appear here.</NoticePanel>}
    {data && <div className="flex flex-wrap items-center justify-between gap-space-sm">
      <Button variant="secondary" size="compact" disabled={!page} onClick={() => setPage(value => value - 1)}>Previous</Button>
      <span className="text-body-sm">Page {page + 1} · {data.count} records</span>
      <Button variant="secondary" size="compact" disabled={(page + 1) * 20 >= data.count} onClick={() => setPage(value => value + 1)}>Next</Button>
    </div>}
    <Button variant="secondary" onClick={() => navigate('/market')}>Explore market</Button>
  </DemoPage>
}
