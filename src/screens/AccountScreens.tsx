import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DemoPage } from '../components/layout/DemoPage'
import { Button, Chip, NoticePanel, PaymentMethodOption, SurfaceCard, TextInput } from '../components/ui'
import { useDemo } from '../context/useDemo'
import { investorProfileOnboardingData as data } from '../data/investorProfileOnboarding'
import type { DemoProfile } from '../types/runtime'
import { authService } from '../services/auth.service'
import { friendlyError } from '../services/errors'

export function WelcomeScreen() {
  const navigate = useNavigate()
  return <DemoPage title="Welcome"><div className="flex flex-1 flex-col justify-center gap-space-lg text-center"><img src="/stockenize-full.png" alt="Stockenize" className="mx-auto w-full max-w-64 object-contain" /><div><Chip variant="primary">Simulated investing</Chip><h2 className="mt-space-lg text-headline-lg-mobile font-bold">Own a piece of<br /><span className="text-primary">what matters.</span></h2><p className="mt-space-md text-body-lg text-on-surface-variant">Explore fractional Indonesian equities and practice investing at your own pace.</p></div><SurfaceCard><p className="text-headline-md font-semibold">Start from Rp10.000</p><p className="mt-space-sm text-body-md text-on-surface-variant">Virtual funds. Clear fees. Persistent account.</p></SurfaceCard><Button onClick={() => navigate('/login?mode=register')}>Get started</Button><Button variant="secondary" onClick={() => navigate('/login')}>Sign in</Button><p className="text-body-sm text-on-surface-variant">Real authentication. No real payment, KYC or stock purchase is performed.</p></div></DemoPage>
}
export function OnboardingScreen() {
  const { state, profile, busy } = useDemo()
  const [alias, setAlias] = useState(state.profile.alias)
  const [risk, setRisk] = useState<DemoProfile['risk']>(state.profile.risk)
  const [type, setType] = useState<DemoProfile['investorType']>(state.profile.investorType)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  return <DemoPage title="Investor profile" back={state.profile.complete ? '/profile' : '/login'}><p className="text-label-mono text-primary">ACCOUNT SETUP · 2 OF 2</p><h2 className="text-headline-md font-semibold">Make this account yours</h2><NoticePanel>This is a simulated investment platform. Do not enter identity document details.</NoticePanel><form className="flex flex-col gap-space-lg" onSubmit={e => { e.preventDefault(); if (alias.trim().length < 2) { setError('Use a name of 2–40 characters.'); return } setError(''); void profile({ alias: alias.trim(), risk, investorType: type, complete: true }).then(() => navigate('/', { replace: true })).catch(err => setError(friendlyError(err))) }}><TextInput label="Display name" value={alias} maxLength={40} onChange={e => setAlias(e.target.value)} error={error || undefined} required /><fieldset className="flex flex-col gap-space-sm"><legend className="mb-space-sm text-body-md font-semibold">Investor type</legend>{data.investorTypes.map(o => <PaymentMethodOption key={o.id} name="type" value={o.id} title={o.label} description={o.description} checked={type === o.id} onChange={() => setType(o.id)} />)}</fieldset><fieldset className="flex flex-col gap-space-sm"><legend className="mb-space-sm text-body-md font-semibold">Risk preference · simulation</legend>{data.riskProfiles.map(o => <PaymentMethodOption key={o.id} name="risk" value={o.id} title={o.label} description={o.description} checked={risk === o.id} onChange={() => setRisk(o.id)} />)}</fieldset><Button type="submit" loading={busy}>Save profile & continue</Button></form></DemoPage>
}
export function ProfileScreen() {
  const { state } = useDemo()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  return <DemoPage title="Profile" tab="profile"><SurfaceCard><h2 className="text-headline-md font-semibold break-words">{state.profile.alias}</h2><p className="mt-space-sm text-body-md text-on-surface-variant">{state.profile.investorType} · {state.profile.risk} preference</p><p className="mt-space-sm text-body-sm">No identity verification has been performed.</p></SurfaceCard><Button variant="secondary" onClick={() => navigate('/onboarding')}>Edit investor profile</Button><NoticePanel title="Your account is stored in Supabase">Your session is managed by Supabase Auth. Demo wallets, holdings and transaction history belong to your account. Local demo data is not imported. Financial records cannot be reset or edited from this browser.</NoticePanel>{error && <NoticePanel variant="error">{error}</NoticePanel>}<Button variant="secondary" loading={busy} onClick={() => { setBusy(true); void authService.logout().then(() => navigate('/login',{replace:true})).catch(err => setError(friendlyError(err))).finally(() => setBusy(false)) }}>Log out</Button></DemoPage>
}
