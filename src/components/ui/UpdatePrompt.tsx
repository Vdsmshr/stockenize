import { useEffect, useRef, useState } from 'react'
import { registerSW } from 'virtual:pwa-register'
import { useAccount } from '../../context/useDemo'
import { Button } from './Button'
import { NoticePanel } from './NoticePanel'

export function UpdatePrompt() {
  const [ready, setReady] = useState(false)
  const update = useRef<(reload?: boolean) => Promise<void>>(undefined)
  const { busy } = useAccount()
  useEffect(() => { update.current = registerSW({ onNeedRefresh: () => setReady(true) }) }, [])
  if (!ready) return null
  return <NoticePanel title="App update available" action={<Button size="compact" disabled={busy} onClick={() => { void update.current?.(true) }}>Reload to update</Button>}>{busy ? 'Wait for the active request before updating.' : 'Account data remains stored in Supabase. Pending requests can be resumed after updating.'}</NoticePanel>
}
