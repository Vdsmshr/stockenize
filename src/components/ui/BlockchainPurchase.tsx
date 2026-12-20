import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Button } from './Button'
import { NoticePanel } from './NoticePanel'
import { connectWallet, issuePurchase } from '../../blockchain/wallet'
import { useInjectedWallet } from '../../hooks/useInjectedWallet'
import { WalletProviderSelect } from './WalletProviderSelect'
import { allocationAction } from '../../services/allocation.service'
import { ServiceError } from '../../services/errors'
import { rememberWallet, walletError, walletPreferred } from '../../blockchain/browserWallet'
import { useAuth } from '../../hooks/useAuth'
import { useOnline } from '../../hooks/useOnline'
import { useAccount } from '../../context/useDemo'

export default function BlockchainPurchase({ id, reserved, broadcast, onRefresh }: { id: string; reserved: boolean; broadcast: boolean; onRefresh: () => void }) {
  const { session } = useAuth()
  const online = useOnline()
  const { refresh } = useAccount()
  const [walletSession, setConnection] = useState<Awaited<ReturnType<typeof connectWallet>>>()
  const [busy, setBusy] = useState(false)
  const [issue, setIssue] = useState('')
  const [status, setStatus] = useState('')
  const working = useRef(false)
  const [submitted, setSubmitted] = useState(false)
  const attempts = useRef(0)
  const discovery = useInjectedWallet(session?.user.id)
  const { provider } = discovery
  const connection = walletSession?.provider === provider ? walletSession : undefined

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
      if (action === 'issue') setStatus('Verify your wallet to submit the purchase.')
      const state = action === 'issue' && connection
        ? await issuePurchase(connection, token, id)
        : (await allocationAction(token, id, 'reconcile')).status
      attempts.current = 0
      if (state === 'closed') onRefresh()
      else if (state === 'submitted' || state === 'confirming') {
        setSubmitted(true)
        setStatus(state === 'confirming' ? 'Confirming allocation.' : 'Allocation submitted. Waiting for confirmation.')
      } else if (action !== 'background' && !submitted) {
        setStatus('No allocation has been confirmed yet.')
      }
    } catch (error) {
      attempts.current++
      if (action !== 'background') { setStatus(''); setIssue(walletError(error)) }
    } finally {
      if (action === 'issue') { void refresh(); onRefresh() }
      working.current = false
      setBusy(false)
    }
  }

  const autoCheck = useEffectEvent(() => {
    if (document.visibilityState === 'visible') return run('background')
  })

  useEffect(() => {
    if (!online || (!submitted && !reserved)) return
    let active = true
    let timer: number
    const poll = async () => {
      await autoCheck()
      if (active) timer = window.setTimeout(poll, 15_000 * 2 ** Math.min(attempts.current, 3))
    }
    const resume = () => { void autoCheck() }
    timer = window.setTimeout(poll, 0)
    document.addEventListener('visibilitychange', resume)
    return () => {
      active = false
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', resume)
    }
  }, [online, reserved, submitted])

  return <>
    {!broadcast && !submitted && <WalletProviderSelect {...discovery} disabled={busy} select={id => {
      setConnection(undefined)
      setIssue('')
      discovery.select(id)
    }} />}
    {connection && <p className="break-all text-body-sm text-on-surface-variant">Destination wallet {connection.address}</p>}
    {issue && <NoticePanel variant="error">{issue}</NoticePanel>}
    {(status || broadcast) && <p role="status" className="text-body-md">{status || 'Allocation submitted. Waiting for confirmation.'}</p>}
    {!broadcast && !submitted && (connection
      ? <><Button loading={busy} disabled={!online} onClick={() => { void run('issue') }}>Verify wallet and submit</Button>
        <Button variant="ghost" disabled={busy} onClick={() => { if (session) rememberWallet(session.user.id, false); setConnection(undefined) }}>Disconnect wallet from Stockenize</Button></>
      : <Button disabled={!online || busy} onClick={() => { void run('connect') }}>Connect wallet</Button>)}
    <Button variant="secondary" disabled={!online || busy} onClick={() => { void run('check') }}>Check confirmation</Button>
  </>
}
