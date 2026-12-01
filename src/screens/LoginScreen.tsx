import { useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { DemoPage } from '../components/layout/DemoPage'
import { BottomSheet, Button, NoticePanel, SurfaceCard, TextInput } from '../components/ui'
import { useAuth } from '../hooks/useAuth'
import { authService } from '../services/auth.service'
import { friendlyError } from '../services/errors'

export function LoginScreen() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const register = params.get('mode') === 'register'
  const auth = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [reset, setReset] = useState(false)
  if (auth.session && !auth.loading) return <Navigate to={auth.recovery ? '/update-password' : '/'} replace />
  async function signIn() {
    setError(''); setMessage('')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || (register ? password.length < 8 : !password.length)) { setError(register ? 'Enter a valid email and a password of at least eight characters.' : 'Enter your email and password.'); return }
    setBusy(true)
    try {
      if (register) {
        const result = await authService.register(email,password)
        setPassword('')
        if (!result.session) setMessage('Check your email to verify your account, then sign in. If this address is already registered, try password recovery.')
      } else { await authService.login(email,password); setPassword('') }
    } catch (err) { setError(friendlyError(err)) } finally { setBusy(false) }
  }
  return <DemoPage title={register ? 'Create account' : 'Sign in'} back="/welcome"><img src="/stockenize-full.png" alt="Stockenize" className="mx-auto w-full max-w-64 object-contain" /><h2 className="text-headline-lg-mobile font-bold">{register ? 'Your investing journey starts here' : 'Welcome back'}</h2><NoticePanel title="Real account · simulated investing">Your account uses Supabase authentication. Purchases and funding use demo money only. New wallets start at zero.</NoticePanel>{auth.error && <NoticePanel variant="error">{auth.error}</NoticePanel>}<SurfaceCard><form className="flex flex-col gap-space-lg" onSubmit={e => { e.preventDefault(); void signIn() }}><TextInput label="Email" type="email" value={email} required autoComplete="email" onChange={e => setEmail(e.target.value)} /><TextInput label="Password" type="password" minLength={register ? 8 : undefined} required autoComplete={register ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} />{error && <NoticePanel variant="error">{error}</NoticePanel>}{message && <NoticePanel variant="success">{message}</NoticePanel>}<Button type="submit" loading={busy} disabled={Boolean(auth.error)}>{register ? 'Register account' : 'Sign in'}</Button><Button variant="ghost" onClick={() => { setReset(true); setMessage(''); setError('') }}>Forgot password?</Button></form></SurfaceCard><Button variant="secondary" disabled={busy || import.meta.env.VITE_ENABLE_GOOGLE_AUTH !== 'true'} onClick={() => { setBusy(true); void authService.google().catch(err => { setError(friendlyError(err)); setBusy(false) }) }}>Continue with Google</Button>{import.meta.env.VITE_ENABLE_GOOGLE_AUTH !== 'true' && <p className="text-body-sm text-on-surface-variant">Google sign-in needs administrator configuration. Biometric sign-in is not available.</p>}<Button variant="ghost" onClick={() => { setError(''); setMessage(''); navigate(register ? '/login' : '/login?mode=register') }}>{register ? 'Already have an account? Sign in' : 'Create an account'}</Button><BottomSheet open={reset} title="Reset password" onClose={() => setReset(false)}><form className="flex flex-col gap-space-lg" onSubmit={e => { e.preventDefault(); setBusy(true); setError(''); void authService.resetPassword(email).then(() => setMessage('If an account exists, a password reset email will arrive shortly.')).catch(err => setError(friendlyError(err))).finally(() => setBusy(false)) }}><TextInput label="Recovery email" type="email" value={email} required onChange={e => setEmail(e.target.value)} />{message && <NoticePanel variant="success">{message}</NoticePanel>}{error && <NoticePanel variant="error">{error}</NoticePanel>}<Button type="submit" loading={busy}>Send reset email</Button></form></BottomSheet></DemoPage>
}

export function PasswordScreen() {
  const { session, loading } = useAuth()
  const [password,setPassword] = useState('')
  const [error,setError] = useState('')
  const [done,setDone] = useState(false)
  const [busy,setBusy] = useState(false)
  return <DemoPage title="Update password" back="/login">{loading ? <p role="status">Validating recovery link…</p> : !session ? <NoticePanel variant="error">This link has expired or is invalid. Request a new password reset email from sign in.</NoticePanel> : done ? <NoticePanel variant="success" action={<Button onClick={() => { window.location.assign('/') }}>Continue to account</Button>}>Password updated successfully.</NoticePanel> : <form className="flex flex-col gap-space-lg" onSubmit={e => { e.preventDefault(); setBusy(true); setError(''); void authService.updatePassword(password).then(() => { setPassword(''); setDone(true) }).catch(err => setError(friendlyError(err))).finally(() => setBusy(false)) }}><TextInput label="New password" type="password" minLength={8} required value={password} autoComplete="new-password" onChange={e => setPassword(e.target.value)} />{error && <NoticePanel variant="error">{error}</NoticePanel>}<Button type="submit" loading={busy}>Update password</Button></form>}</DemoPage>
}

export function AuthCallbackScreen() {
  const { session, loading, error, recovery } = useAuth()
  if (!loading && session) return <Navigate to={recovery ? '/update-password' : '/'} replace />
  return <DemoPage title="Confirming sign-in"><NoticePanel title={loading ? 'Restoring your session…' : 'Sign-in could not be confirmed'}>{error ?? (loading ? 'Please wait while Supabase validates your link.' : 'The link may be expired or already used. Return to sign in to request a new link.')}</NoticePanel><Button onClick={() => { window.location.assign('/login') }}>Return to sign in</Button></DemoPage>
}
