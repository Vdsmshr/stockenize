import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Button } from './Button'
import { NoticePanel } from './NoticePanel'
import { allocationAction, connectWallet, injectedProvider, redeemPurchase } from '../../blockchain/wallet'
import { ServiceError } from '../../services/errors'
import { rememberWallet, walletError, walletPreferred } from '../../blockchain/browserWallet'
import { useAuth } from '../../hooks/useAuth'
import { useOnline } from '../../hooks/useOnline'
import { useAccount } from '../../context/useDemo'

export default function BlockchainPurchase({ id, reserved, onRefresh }: { id: string; reserved: boolean; onRefresh: () => void }) {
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

  async function run(action: 'connect' | 'issue' | 'check' | 'background') {
    if (!session || !online || working.current) return
    working.current = true
    if (action !== 'background') { setBusy(true); setIssue('') }
    try {
      const token = session.access_token
      if (action === 'connect') {
        if (!provider) throw new ServiceError('Open Stockenize in a browser with an Ethereum wallet extension.')
        const next = await connectWallet(provider, token, id, walletPreferred(session.user.id))
        rememberWallet(session.user.id, true)
        setConnection(next)
        return
      }
      const state = action === 'issue' && connection
        ? await redeemPurchase(connection, token, id)
        : (await allocationAction(token, id, 'reconcile')).status
      if (state === 'closed') onRefresh()
      else if (state === 'submitted' || state === 'confirming') {
        setSubmitted(true)
        setStatus('Waiting for test-chain confirmation. This receipt updates automatically.')
      } else if (action !== 'background' && !submitted) {
        setStatus('No confirmed allocation yet. Check the wallet activity before retrying a failed or dropped transaction.')
      }
    } catch (error) {
      if (action !== 'background') setIssue(walletError(error))
    } finally {
      if (action === 'issue') { void refresh(); onRefresh() }
      working.current = false
      setBusy(false)
    }
  }

  const autoCheck = useEffectEvent(() => {
    if (document.visibilityState === 'visible') void run('background')
  })

  useEffect(() => {
    if (!online || (!submitted && !reserved)) return
    const timer = window.setInterval(() => autoCheck(), 15_000)
    const resume = () => autoCheck()
    document.addEventListener('visibilitychange', resume)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', resume)
    }
  }, [online, reserved, submitted])

  return <>
    <NoticePanel title="Test-chain purchase">
      Connect an Ethereum wallet, verify that you control it, and submit the allocation using test gas. Your simulated cash is debited only after a confirmed allocation.
    </NoticePanel>
    {connection && <p className="break-all text-body-sm text-on-surface-variant">Connected wallet {connection.address}</p>}
    {issue && <NoticePanel variant="error">{issue}</NoticePanel>}
    {status && <p role="status" className="text-body-md">{status}</p>}
    {connection
      ? <><Button disabled={!online || busy || submitted} onClick={() => { void run('issue') }}>Verify wallet and submit</Button>
        <Button variant="ghost" disabled={busy} onClick={() => { if (session) rememberWallet(session.user.id, false); setConnection(undefined) }}>Disconnect wallet from Stockenize</Button></>
      : <Button disabled={!online || busy} onClick={() => { void run('connect') }}>Connect test wallet</Button>}
    <Button variant="secondary" disabled={!online || busy} onClick={() => { void run('check') }}>Check confirmation</Button>
  </>
}
