import { useLocation } from 'react-router-dom'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { DemoPage } from '../components/layout/DemoPage'
import { Button, NoticePanel, SurfaceCard, TextInput } from '../components/ui'
import { screenBrandImages } from '../data/brandLogo'
import { authService } from '../services/auth.service'
import { friendlyError } from '../services/errors'
import { useAuth } from '../hooks/useAuth'

export function ForgotPasswordScreen() {
  const { state } = useLocation()
  const { error: authError } = useAuth()
  const [email, setEmail] = useState(typeof state?.email === 'string' ? state.email : '')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const locked = useRef(false)

  async function send() {
    if (locked.current) return
    locked.current = true
    setBusy(true)
    setError('')
    try {
      await authService.resetPassword(email.trim())
      setSent(true)
    } catch (err) {
      setError(friendlyError(err))
    } finally {
      locked.current = false
      setBusy(false)
    }
  }

  return <DemoPage title="Reset password" centered>
    <SurfaceCard><div className="flex flex-col items-center gap-space-md">
    <img {...screenBrandImages.login} width={1608} height={520} className="h-auto w-44 self-center" />
    <div className="text-center">
      <h1 className="text-headline-lg-mobile font-bold">Reset password</h1>
      <p className="mt-space-sm text-body-md text-on-surface-variant">Enter your email to request a password reset link.</p>
    </div>
    </div></SurfaceCard>
    {sent ? <NoticePanel variant="success" title="Check your inbox">
      If an account exists for this address, you’ll receive a password reset email.
    </NoticePanel> : <SurfaceCard><form className="flex flex-col gap-space-md" onSubmit={event => { event.preventDefault(); void send() }}>
      <TextInput label="Email" type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} />
      {(error || authError) && <NoticePanel variant="error">{error || authError}</NoticePanel>}
      <Button type="submit" loading={busy} disabled={Boolean(authError)}>Send reset email</Button>
    </form></SurfaceCard>}
    <Link to="/login" className="self-center rounded p-2 font-semibold text-primary hover:underline">Return to sign in</Link>
  </DemoPage>
}
