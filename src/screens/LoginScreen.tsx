import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import AppShell from '../components/layout/AppShell'
import { BottomSheet, Button, Chip, Icon, NoticePanel, SurfaceCard, TextInput } from '../components/ui'
import { loginData as data } from '../data/login'
import { screenBrandImages } from '../data/brandLogo'
import { demoContent } from '../data/demoContent'
import type { LoginPanelId } from '../types/demo'

function GoogleMark() {
  return <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true"><path fill="var(--color-google-blue)" d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.89-1.74 2.98-4.3 2.98-7.36Z" /><path fill="var(--color-google-green)" d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.05.97-3.38.97-2.6 0-4.8-1.75-5.59-4.1H3.07v2.59A10 10 0 0 0 12 22Z" /><path fill="var(--color-google-yellow)" d="M6.41 13.95A6 6 0 0 1 6.1 12c0-.68.11-1.34.31-1.95V7.46H3.07A10 10 0 0 0 2 12c0 1.61.38 3.14 1.07 4.54l3.34-2.59Z" /><path fill="var(--color-google-red)" d="M12 5.95c1.47 0 2.79.5 3.82 1.5l2.87-2.87A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.93 5.46l3.34 2.59c.79-2.35 2.99-4.1 5.59-4.1Z" /></svg>
}

export function LoginScreen() {
  const navigate = useNavigate()
  const reducedMotion = useReducedMotion()
  const [email, setEmail] = useState<string>(data.email.initialValue)
  const [password, setPassword] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [panel, setPanel] = useState<LoginPanelId | null>(null)
  const [resetSent, setResetSent] = useState(false)
  const [resetEmail, setResetEmail] = useState<string>(data.email.initialValue)
  const copy = demoContent.login
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (emailValid && password.trim()) navigate('/')
  }
  function openPanel(id: LoginPanelId) { setResetSent(false); setPanel(id) }
  const panelCopy = panel ? copy.panels[panel] : null
  return (
    <AppShell>
      <motion.div initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} className="flex min-h-full flex-col gap-space-lg px-gutter-mobile pb-space-lg pt-space-md">
        <SurfaceCard className="flex flex-col items-center bg-linear-to-br from-surface-container-lowest to-surface-container-low/40 py-space-lg text-center">
          <div className="mb-space-md aspect-[3/1] w-full max-w-64 overflow-hidden"><img src={screenBrandImages.login.src} alt={screenBrandImages.login.alt} className="size-full object-cover" /></div>
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile">{data.heading}</h1>
          <p className="mt-space-sm font-body-md text-body-md text-on-surface-variant">{data.description}</p>
          <div className="mt-space-sm"><Chip variant="primary" dot><span className="uppercase">{data.securityBadge}</span></Chip></div>
        </SurfaceCard>

        <SurfaceCard padding="spacious">
          <form onSubmit={signIn} noValidate className="flex flex-col gap-space-lg">
            <TextInput label={data.email.label} type="email" name="email" autoComplete="username" required value={email} onChange={event => setEmail(event.target.value)} placeholder={data.email.placeholder}
              leadingIcon={<Icon name="alternate_email" />} status={emailValid ? 'success' : 'default'} error={submitted && !emailValid ? copy.emailError : undefined}
              labelAccessory={<span className="inline-flex items-center gap-1 font-label-mono-sm text-label-mono-sm text-primary"><Icon name="lock" className="text-body-sm" />{data.email.statusLabel}</span>} />
            <TextInput label={data.password.label} type="password" name="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} placeholder={data.password.maskedPreview}
              leadingIcon={<Icon name="lock" />} error={submitted && !password.trim() ? copy.passwordError : undefined}
              labelAccessory={<button type="button" onClick={() => openPanel('forgot')} className="rounded-sm font-body-sm text-body-sm text-primary active:text-brand-indigo focus-visible:outline-2 focus-visible:outline-primary">Forgot password?</button>} />
            <div className="flex flex-col gap-space-md">
              <Button fullWidth type="submit" trailingIcon={<Icon name="arrow_forward" />}>{data.actions[0].label}</Button>
              <button type="button" onClick={() => openPanel('biometric')} className="inline-flex min-h-10 items-center justify-center gap-space-sm rounded-full bg-primary-fixed px-space-sm py-space-sm font-body-sm text-body-sm text-on-primary-fixed transition active:bg-primary-fixed-dim focus-visible:outline-2 focus-visible:outline-primary"><Icon name="fingerprint" />{data.biometric.label}</button>
            </div>
            <div className="flex items-center gap-space-md font-body-sm text-body-sm text-on-surface-variant"><span className="h-px flex-1 bg-outline-variant/60" />{copy.divider}<span className="h-px flex-1 bg-outline-variant/60" /></div>
            <Button fullWidth variant="secondary" onClick={() => openPanel('google')} leadingIcon={<GoogleMark />}>{data.actions[2].label}</Button>
          </form>
        </SurfaceCard>

        <div className="flex items-center gap-space-sm rounded-md bg-surface-container-low p-space-md">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-surface-container-lowest text-primary"><Icon name="token" /></span>
          <div className="min-w-0 flex-1"><p className="font-body-sm text-body-sm font-medium">{data.vault.name}</p><p className="font-label-mono-sm text-label-mono-sm text-on-surface-variant">Active Ledger: {data.vault.ledgerId}</p></div>
          <span className="rounded-sm bg-surface-container-lowest px-space-sm py-space-xs font-label-mono text-label-mono text-primary">{data.vault.apyPercent}% APY</span>
        </div>
        <div className="mt-auto flex flex-col items-center gap-space-md text-center">
          <p className="font-body-md text-body-md text-on-surface-variant">{copy.accountPrompt} <button type="button" onClick={() => openPanel('signup')} className="inline-flex items-center gap-1 rounded-sm font-semibold text-primary active:text-brand-indigo focus-visible:outline-2 focus-visible:outline-primary">{data.actions[3].label}<Icon name="open_in_new" className="text-body-sm" /></button></p>
          <Link to="/" className="inline-flex min-h-9 items-center gap-1 rounded-md px-space-sm font-body-sm text-body-sm text-on-surface-variant active:bg-surface-container focus-visible:outline-2 focus-visible:outline-primary"><Icon name="arrow_back" className="text-body-md" />{copy.backHome}</Link>
        </div>
      </motion.div>
      <BottomSheet open={panel !== null} title={panelCopy?.title ?? ''} description={panelCopy?.description} onClose={() => setPanel(null)}>
        {panel === 'forgot' ? <form onSubmit={event => { event.preventDefault(); setResetSent(true) }} className="flex flex-col gap-space-md">
          <TextInput label={data.email.label} type="email" required value={resetEmail} onChange={event => { setResetEmail(event.target.value); setResetSent(false) }} autoComplete="email" />
          {resetSent && <NoticePanel variant="success">{copy.resetConfirmation}</NoticePanel>}
          <Button fullWidth type="submit">Preview password reset</Button>
        </form> : <div className="flex flex-col gap-space-lg"><div className="flex justify-center text-primary"><Icon name={panel === 'biometric' ? 'fingerprint' : panel === 'google' ? 'account_circle' : 'auto_awesome'} className="text-display" /></div><Button fullWidth onClick={() => navigate('/')} trailingIcon={<Icon name="arrow_forward" />}>{copy.demoContinue}</Button></div>}
      </BottomSheet>
    </AppShell>
  )
}
