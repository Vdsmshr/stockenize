import { useEffect, useRef, useState } from 'react'
import { Button } from './Button'
import { NoticePanel } from './NoticePanel'
import { allocationAction, connectWallet, injectedProvider, redeemPurchase } from '../../blockchain/wallet'
import { friendlyError, ServiceError } from '../../services/errors'
import { useAuth } from '../../hooks/useAuth'
import { useOnline } from '../../hooks/useOnline'
import { useAccount } from '../../context/useDemo'

export default function BlockchainPurchase({ id, onRefresh }: { id: string; onRefresh: () => void }) {
  const { session } = useAuth()
  const online = useOnline()
  const { refresh } = useAccount()
  const [connection, setConnection] = useState<Awaited<ReturnType<typeof connectWallet>>>()
  const [busy, setBusy] = useState(false)
  const [issue, setIssue] = useState('')
  const [status, setStatus] = useState('')
  const working = useRef(false)
  const [submitted, setSubmitted] = useState(false)
  const provider = injectedProvider()

  useEffect(() => {
    if (!provider) return
    const clear = () => setConnection(undefined)
    provider.on('accountsChanged', clear)
    provider.on('chainChanged', clear)
    provider.on('disconnect', clear)
    return () => {
      provider.removeListener('accountsChanged', clear)
      provider.removeListener('chainChanged', clear)
      provider.removeListener('disconnect', clear)
    }
  }, [provider])

  async function run(action: 'connect' | 'issue' | 'check') {
    if (!session || !online || working.current) return
    working.current = true
    setBusy(true)
    setIssue('')
    setStatus('')
    try {
      const token = session.access_token
      if (action === 'connect') {
        if (!provider) throw new ServiceError('Open Stockenize in a browser with an Ethereum wallet extension.')
        setConnection(await connectWallet(provider, token, id))
        return
      }
      const state = action === 'issue' && connection
        ? await redeemPurchase(connection, token, id)
        : (await allocationAction(token, id, 'reconcile')).status
      if (state === 'closed') onRefresh()
      else if (state === 'submitted' || state === 'confirming') {
        setSubmitted(true)
        setStatus('Waiting for test-chain finality. Use Check confirmation to update this receipt.')
      } else {
        setSubmitted(false)
        setStatus('No confirmed allocation yet. Check the wallet activity before retrying a failed or dropped transaction.')
      }
    } catch (error) {
      const code = typeof error === 'object' && error && 'code' in error ? error.code : undefined
      const rejected = code === 4001 || (error instanceof Error && /user rejected|user denied/i.test(error.message))
      setIssue(rejected ? 'You declined the wallet request. You can try again or check the existing purchase.' : friendlyError(error))
    } finally {
      if (action === 'issue') void refresh()
      working.current = false
      setBusy(false)
    }
  }

  return <>
    <NoticePanel title="Test-chain purchase">
      Connect an Ethereum wallet, verify that you control it, and submit the allocation using test gas. Your simulated cash is debited only after a confirmed allocation. These tokens represent a classroom simulation.
    </NoticePanel>
    {connection && <p className="break-all text-body-sm text-on-surface-variant">Connected wallet {connection.address}</p>}
    {issue && <NoticePanel variant="error">{issue}</NoticePanel>}
    {status && <p role="status" className="text-body-md">{status}</p>}
    {connection
      ? <><Button disabled={!online || busy || submitted} onClick={() => { void run('issue') }}>Verify wallet and submit</Button>
        <Button variant="ghost" disabled={busy} onClick={() => setConnection(undefined)}>Disconnect wallet from Stockenize</Button></>
      : <Button disabled={!online || busy} onClick={() => { void run('connect') }}>Connect test wallet</Button>}
    <Button variant="secondary" disabled={!online || busy} onClick={() => { void run('check') }}>Check confirmation</Button>
  </>
}
