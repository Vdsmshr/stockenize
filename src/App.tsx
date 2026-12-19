import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { HomeScreen } from './screens/HomeScreen'
import { AuthCallbackScreen, LoginScreen, PasswordScreen } from './screens/LoginScreen'
import { AccountProvider } from './context/DemoContext'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { WelcomeScreen, OnboardingScreen, ProfileScreen } from './screens/AccountScreens'
import { MarketScreen } from './screens/MarketScreen'
import { PortfolioScreen, StockScreen } from './screens/AssetScreens'
import { ActivityScreen } from './screens/ActivityScreen'
import { UpdatePrompt } from './components/ui/UpdatePrompt'
import { RouteErrorBoundary } from './components/layout/RouteErrorBoundary'

const BuyScreen = lazy(() => import('./screens/TradeScreens').then(m => ({ default: m.BuyScreen })))
const AddFundsScreen = lazy(() => import('./screens/TradeScreens').then(m => ({ default: m.AddFundsScreen })))
const TransactionScreen = lazy(() => import('./screens/TradeScreens').then(m => ({ default: m.TransactionScreen })))

function AppRoutes() {
  const location = useLocation()
  return (
      <RouteErrorBoundary key={location.pathname + location.search}><Routes>
        <Route path="/welcome" element={<WelcomeScreen />} />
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

function App() {
  return <AuthProvider><AccountProvider><BrowserRouter><div className="fixed inset-x-0 top-0 z-50 mx-auto max-w-lg"><UpdatePrompt /></div><Suspense fallback={<p role="status" className="p-space-lg text-body-lg">Loading Stockenize…</p>}><AppRoutes /></Suspense></BrowserRouter></AccountProvider></AuthProvider>
}

export default App
