import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthCallbackScreen, LoginScreen, PasswordScreen } from './screens/LoginScreen'
import { AccountProvider } from './context/DemoContext'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { WelcomeScreen } from './screens/WelcomeScreen'
import { ForgotPasswordScreen } from './screens/ForgotPasswordScreen'
import { screenBrandImages } from './data/brandLogo'
import { UpdatePrompt } from './components/ui/UpdatePrompt'
import { RouteErrorBoundary } from './components/layout/RouteErrorBoundary'

const HomeScreen = lazy(() => import('./screens/HomeScreen').then(m => ({ default: m.HomeScreen })))
const OnboardingScreen = lazy(() => import('./screens/AccountScreens').then(m => ({ default: m.OnboardingScreen })))
const ProfileScreen = lazy(() => import('./screens/AccountScreens').then(m => ({ default: m.ProfileScreen })))
const MarketScreen = lazy(() => import('./screens/MarketScreen').then(m => ({ default: m.MarketScreen })))
const PortfolioScreen = lazy(() => import('./screens/AssetScreens').then(m => ({ default: m.PortfolioScreen })))
const StockScreen = lazy(() => import('./screens/AssetScreens').then(m => ({ default: m.StockScreen })))
const ActivityScreen = lazy(() => import('./screens/ActivityScreen').then(m => ({ default: m.ActivityScreen })))
const BuyScreen = lazy(() => import('./screens/TradeScreens').then(m => ({ default: m.BuyScreen })))
const AddFundsScreen = lazy(() => import('./screens/TradeScreens').then(m => ({ default: m.AddFundsScreen })))
const TransactionScreen = lazy(() => import('./screens/TradeScreens').then(m => ({ default: m.TransactionScreen })))

function AppRoutes() {
  const location = useLocation()
  return (
      <RouteErrorBoundary key={location.pathname + location.search}><Routes>
        <Route path="/welcome" element={<WelcomeScreen />} />
        <Route path="/forgot-password" element={<ForgotPasswordScreen />} />
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/auth/callback" element={<AuthCallbackScreen />} />
        <Route path="/update-password" element={<PasswordScreen />} />
        <Route element={<ProtectedRoute profile={false} />}><Route path="/onboarding" element={<OnboardingScreen />} /></Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/market" element={<MarketScreen />} />
          <Route path="/stocks/:ticker" element={<StockScreen />} />
          <Route path="/portfolio" element={<PortfolioScreen />} />
          <Route path="/profile" element={<ProfileScreen />} />
          <Route path="/profile/edit" element={<OnboardingScreen editing />} />
          <Route path="/activity" element={<ActivityScreen />} />
          <Route path="/buy/:ticker" element={<BuyScreen />} />
          <Route path="/review/:ticker" element={<BuyScreen phase="review" />} />
          <Route path="/insufficient/:ticker" element={<BuyScreen phase="insufficient" />} />
          <Route path="/add-funds" element={<AddFundsScreen />} />
          <Route path="/processing/:id" element={<TransactionScreen />} />
          <Route path="/success/:id" element={<TransactionScreen />} />
          <Route path="/failed/:id" element={<TransactionScreen />} />
          <Route path="/transactions/:id" element={<TransactionScreen />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes></RouteErrorBoundary>
  )
}

function Launch() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 3000)
    return () => window.clearTimeout(timer)
  }, [])
  if (ready) return <AppRoutes />
  return <div role="status" className="grid min-h-dvh place-items-center bg-surface">
    <img {...screenBrandImages.login} width={1608} height={520} className="h-auto w-48" />
    <span className="sr-only">Loading Stockenize</span>
  </div>
}

function App() {
  return <AuthProvider><AccountProvider><BrowserRouter><div className="fixed inset-x-0 top-0 z-50 mx-auto max-w-lg"><UpdatePrompt /></div><Suspense fallback={<p role="status" className="p-space-lg text-body-lg">Loading Stockenize…</p>}><Launch /></Suspense></BrowserRouter></AccountProvider></AuthProvider>
}

export default App
