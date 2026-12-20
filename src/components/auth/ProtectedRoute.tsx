import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useAccount } from '../../context/useDemo'
import { DemoPage } from '../layout/DemoPage'
import { Button, NoticePanel } from '../ui'
import { authService } from '../../services/auth.service'
import { useOnline } from '../../hooks/useOnline'
import { hasCompleted, introKey } from '../../utils/onboarding'
import { routeAccess } from '../../utils/authState'
export function ProtectedRoute({ profile=true }: { profile?: boolean }) {
  const online = useOnline()
  const { pathname } = useLocation()
  const auth = useAuth()
  const account = useAccount()
  const access=routeAccess({loading:auth.loading,signedIn:Boolean(auth.session),recovery:auth.recovery,loaded:Boolean(account.snapshot),failed:!account.snapshot && Boolean(account.error),complete:Boolean(account.snapshot?.state.profile.complete),requireProfile:profile})
  if (access==='auth-loading') return <p role="status" className="p-space-lg">Restoring your session…</p>
  if (access==='login') return <Navigate to={pathname === '/' && !hasCompleted(introKey) ? '/welcome' : '/login'} replace />
  if (access==='recovery') return <Navigate to="/update-password" replace />
  if (access==='account-loading' && !online) return <DemoPage title="Account unavailable">
    <p role="status">Reconnect to load your account.</p>
  </DemoPage>
  if (access==='account-loading') return <p role="status" className="p-space-lg">Loading your account…</p>
  if (access==='error') return <DemoPage title="Account unavailable"><NoticePanel variant="error">{account.error ?? 'Your account could not be loaded.'}</NoticePanel><Button onClick={() => { void account.refresh() }}>Retry connection</Button><Button variant="secondary" onClick={() => { void authService.logout().catch(() => {}) }}>Return to sign in</Button></DemoPage>
  if (access==='onboarding') return <Navigate to="/onboarding" replace />
  return <Outlet key={auth.session?.user.id} />
}
