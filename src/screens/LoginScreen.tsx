import { useRef, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { DemoPage } from '../components/layout/DemoPage'
import { BottomSheet, Button, NoticePanel, SurfaceCard, TextInput } from '../components/ui'
import { useAuth } from '../hooks/useAuth'
import { screenBrandImages } from '../data/brandLogo'
import { authService } from '../services/auth.service'
import { friendlyError, ServiceError } from '../services/errors'

export function LoginScreen() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const register = params.get('mode') === 'register'
  const auth = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [pendingEmail, setPendingEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [reset, setReset] = useState(false)
  const [recoveryEmail, setRecoveryEmail] = useState('')
  const [recoveryError, setRecoveryError] = useState('')
  const recoveryTrigger = useRef<HTMLButtonElement>(null)
  const locked = useRef(false)
  if (auth.session && !auth.loading) return <Navigate to={auth.recovery ? '/update-password' : '/'} replace />

  async function request(action: () => Promise<void>, onError = setError) {
    if (locked.current) return
    locked.current = true
    setBusy(true)
    onError('')
    try { await action() }
    catch (err) { onError(friendlyError(err)) }
    finally { locked.current = false; setBusy(false) }
  }

  async function signIn() {
    setMessage('')
    setPendingEmail('')
    const address = email.trim()
    if (register && password !== confirmation) throw new ServiceError('The passwords must match.')
    if (!register) {
      await authService.login(address, password)
      return
    }
    const result = await authService.register(address, password)
    setPassword('')
    setConfirmation('')
    if (!result.session) {
      setPendingEmail(address)
      setMessage('Check your inbox for a verification email. If you already have an account, sign in or reset your password.')
    }
  }

  return <DemoPage title={register ? 'Create account' : 'Sign in'} back="/welcome">
    <SurfaceCard><div className="flex flex-col items-center gap-space-md text-center">
      <img {...screenBrandImages.login} width={1608} height={520} className="h-auto w-44" />
      <div><h2 className="text-headline-lg-mobile font-bold">{register ? 'Start investing with demo funds' : 'Welcome back'}</h2>
      <p className="mt-space-sm text-body-md text-on-surface-variant">{register ? 'Create an account to explore fractional Indonesian equities.' : 'Sign in to continue your investing simulation.'}</p></div>
    </div></SurfaceCard>
    {auth.error && <NoticePanel variant="error">{auth.error}</NoticePanel>}
    <SurfaceCard>
      <form className="flex flex-col gap-space-md" onSubmit={e => { e.preventDefault(); void request(signIn) }}>
        <TextInput label="Email" type="email" value={email} required autoComplete="email" onChange={e => setEmail(e.target.value)} />
        <TextInput label="Password" type="password" minLength={register ? 8 : undefined} required
          autoComplete={register ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} />
        {register && <TextInput label="Confirm password" type="password" minLength={8} required
          autoComplete="new-password" value={confirmation} onChange={e => setConfirmation(e.target.value)} />}
        {error && <NoticePanel variant="error">{error}</NoticePanel>}
        {message && <NoticePanel variant="success">{message}</NoticePanel>}
        <Button type="submit" loading={busy} disabled={Boolean(auth.error) || auth.loading}>{register ? 'Register account' : 'Sign in'}</Button>
        {pendingEmail && <Button variant="secondary" disabled={busy} onClick={() => {
          void request(async () => {
            setMessage('')
            await authService.resendConfirmation(pendingEmail)
            setMessage('If verification is pending, check your inbox for a new email.')
          })
        }}>Resend verification email</Button>}
        {!register && <Button ref={recoveryTrigger} variant="ghost" onClick={() => { setRecoveryEmail(email); setRecoveryError(''); setReset(true) }}>Forgot password?</Button>}
        {import.meta.env.VITE_ENABLE_GOOGLE_AUTH === 'true' && <Button variant="secondary" disabled={busy || Boolean(auth.error)}
          onClick={() => { void request(async () => { await authService.google() }) }}>Continue with Google</Button>}
      </form>
    </SurfaceCard>
    <Button variant="ghost" onClick={() => navigate(register ? '/login' : '/login?mode=register')}>
      {register ? 'Already have an account? Sign in' : 'Create an account'}
    </Button>
    <BottomSheet open={reset} title="Reset password" onClose={() => setReset(false)} returnFocus={recoveryTrigger}>
      <form className="flex flex-col gap-space-md" onSubmit={e => {
        e.preventDefault()
        void request(async () => {
          await authService.resetPassword(recoveryEmail.trim())
          setReset(false)
          setMessage('If an account exists, a password reset email will arrive shortly.')
        }, setRecoveryError)
      }}>
        <TextInput label="Recovery email" type="email" value={recoveryEmail} required onChange={e => setRecoveryEmail(e.target.value)} />
        {recoveryError && <NoticePanel variant="error">{recoveryError}</NoticePanel>}
        <Button type="submit" loading={busy}>Send reset email</Button>
      </form>
    </BottomSheet>
  </DemoPage>
}

export function PasswordScreen() {
  const { session, loading, recovery } = useAuth()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)
  const locked = useRef(false)

  async function update() {
    if (locked.current) return
    if (password !== confirm) {
      setError('The passwords must match.')
      return
    }
    locked.current = true
    setBusy(true)
    setError('')
    try {
      await authService.updatePassword(password)
      setPassword('')
      setConfirm('')
      setDone(true)
    } catch (err) { setError(friendlyError(err)) }
    finally { locked.current = false; setBusy(false) }
  }

  return <DemoPage title="Update password" back={session && !recovery ? '/profile' : '/login'}>
    {loading ? <p role="status">Validating session…</p> : !session
      ? <NoticePanel variant="error">This link has expired or is invalid. Request a new password reset email from sign in.</NoticePanel>
      : done ? <NoticePanel variant="success" action={<Button onClick={() => { window.location.assign('/') }}>Continue to account</Button>}>Password updated successfully.</NoticePanel>
      : <form className="flex flex-col gap-space-md" onSubmit={event => { event.preventDefault(); void update() }}>
        <TextInput label="New password" type="password" minLength={8} required value={password} autoComplete="new-password" onChange={e => setPassword(e.target.value)} />
        <TextInput label="Confirm new password" type="password" minLength={8} required value={confirm} autoComplete="new-password" onChange={e => setConfirm(e.target.value)} />
        {error && <NoticePanel variant="error">{error}</NoticePanel>}
        <Button type="submit" loading={busy}>Update password</Button>
      </form>}
  </DemoPage>
}

export function AuthCallbackScreen() {
  const { session, loading, error, recovery } = useAuth()
  if (!loading && session) return <Navigate to={recovery ? '/update-password' : '/'} replace />
  return <DemoPage title="Confirming sign-in"><NoticePanel title={loading ? 'Restoring your session…' : 'Sign-in could not be confirmed'}>{error ?? (loading ? 'Please wait while Supabase validates your link.' : 'The link may be expired or already used. Return to sign in to request a new link.')}</NoticePanel><Button onClick={() => { window.location.assign('/login') }}>Return to sign in</Button></DemoPage>
}
