import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { DemoContext } from './useDemo'
import type { AccountSnapshot } from './useDemo'
import { useAuth } from '../hooks/useAuth'
import { marketService } from '../services/market.service'
import { profileService } from '../services/profile.service'
import { paymentService, portfolioService, walletService } from '../services/account.service'
import { transactionService, operation } from '../services/transaction.service'
import { orderService } from '../services/order.service'
import { friendlyError, requireOnline, ServiceError } from '../services/errors'
import type { DemoProfile, Submission } from '../types/runtime'

export function AccountProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  const userId = session?.user.id
  const identity = useRef(userId)
  useLayoutEffect(() => { identity.current = userId }, [userId])
  const generation = useRef(0)
  const mutation = useRef(false)
  const [busy, setBusy] = useState(false)
  const [account, setAccount] = useState<{ userId?: string; data: AccountSnapshot | null; error: string | null; loading: boolean }>({ data: null, error: null, loading: true })
  const refresh = useCallback(async () => {
    if (!userId) return
    const request = ++generation.current
    if (identity.current !== userId || request !== generation.current) return
    setAccount(s => ({ ...s, userId, data: s.userId === userId ? s.data : null, loading: true, error: null }))
    try {
      const [personal, wallet, holdings, equities, methods, rules, recent] = await Promise.all([profileService.get(userId), walletService.get(userId), portfolioService.holdings(userId), marketService.list(), paymentService.list(), marketService.settings(), transactionService.list(userId)])
      if (identity.current !== userId || request !== generation.current) return
      const data: AccountSnapshot = {
        state: { version: 1, authenticated: true, profile: { alias: personal.profile.full_name, risk: personal.investor.risk_tolerance as DemoProfile['risk'], investorType: personal.investor.investor_type as DemoProfile['investorType'], complete: personal.investor.onboarding_completed }, cashIdr: Number(wallet.available_balance), reservedCashIdr: Number(wallet.reserved_balance), holdings: holdings.map(h => { if (!h.symbol) throw new ServiceError('Portfolio data is incomplete.'); return { ticker: h.symbol, microUnits: Math.round(Number(h.quantity)*1000000), costIdr: Number(h.total_cost) } }), orders: recent.rows.map(t => operation(t)) },
        equities, methods: methods.map(m => ({ id: m.code, name: m.name })), rules, syncedAt: new Date().toISOString(),
      }
      setAccount({ userId, data, error: null, loading: false })
    } catch (error) {
      if (identity.current === userId && request === generation.current) setAccount(s => ({ ...s, userId, loading: false, error: friendlyError(error) }))
    }
  }, [userId])
  useEffect(() => {
    // Financial snapshots from the former prototype are never imported into accounts.
    try { localStorage.removeItem('stockenize-demo-v1') } catch { /* Storage can be disabled. */ }
    let active = true
    queueMicrotask(() => {
      if (!active) return
      if (userId) void refresh()
      else setAccount({ data: null, error: null, loading: false })
    })
    const readAgain = () => { if (document.visibilityState === 'visible') void refresh() }
    window.addEventListener('online', readAgain)
    window.addEventListener('focus', readAgain)
    return () => { active = false; window.removeEventListener('online', readAgain); window.removeEventListener('focus', readAgain) }
  }, [refresh,userId])
  const run = useCallback(async <T,>(action: () => Promise<T>): Promise<T> => {
    requireOnline()
    if (!userId || identity.current !== userId) throw new ServiceError('Please sign in again.')
    if (mutation.current) throw new ServiceError('Another request is in progress. Please wait.')
    mutation.current = true; setBusy(true)
    try { return await action() } finally { mutation.current = false; setBusy(false) }
  }, [userId])
  const saveProfile = useCallback(async (p: DemoProfile) => run(async () => { await profileService.update(userId!,p); await refresh() }), [run,userId,refresh])
  const submit = useCallback(async (command: Submission) => run(async () => { const t = await orderService.create(command); await refresh(); return t.id }), [run,refresh])
  const execute = useCallback(async (id: string) => run(async () => { await orderService.execute(id); const result = await transactionService.get(id); await refresh(); return result }), [run,refresh])
  const snapshot = userId && account.userId === userId ? account.data : null
  return <DemoContext.Provider value={{ snapshot, loading: Boolean(userId) && (account.userId !== userId || account.loading), error: account.userId === userId ? account.error : null, busy, refresh, profile: saveProfile, submit, execute }}>{children}</DemoContext.Provider>
}
