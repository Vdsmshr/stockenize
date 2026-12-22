import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { DemoContext } from './useDemo'
import type { AccountSnapshot } from './useDemo'
import { useAuth } from '../hooks/useAuth'
import { marketService } from '../services/market.service'
import { profileService } from '../services/profile.service'
import type { ProfileUpdate } from '../services/profile.service'
import { paymentService, portfolioService, walletService } from '../services/account.service'
import { transactionService, operation } from '../services/transaction.service'
import { allocationAction } from '../services/allocation.service'
import { orderService } from '../services/order.service'
import { friendlyError, requireOnline, ServiceError } from '../services/errors'
import type { DemoProfile, Submission } from '../types/runtime'

export function AccountProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  const userId = session?.user.id
  const identity = useRef(userId)
  const generation = useRef(0)
  const read = useRef<{ userId: string; promise: Promise<void> } | undefined>(undefined)
  useLayoutEffect(() => {
    if (identity.current === userId) return
    identity.current = userId
    generation.current++
    read.current = undefined
  }, [userId])
  const failures = useRef(0)
  const mutation = useRef(false)
  const [busy, setBusy] = useState(false)
  const [account, setAccount] = useState<{ userId?: string; data: AccountSnapshot | null; error: string | null; loading: boolean }>({ data: null, error: null, loading: true })
  const readSnapshot = useCallback(async () => {
    if (!userId || !navigator.onLine) return
    const request = ++generation.current
    if (identity.current !== userId || request !== generation.current) return
    setAccount(s => ({ ...s, userId, data: s.userId === userId ? s.data : null, loading: true, error: s.userId === userId ? s.error : null }))
    try {
      const [personal, wallet, holdings, equities, methods, rules, recent, avatarSrc] = await Promise.all([profileService.get(userId), walletService.get(userId), portfolioService.holdings(userId), marketService.list(), paymentService.list(), marketService.settings(), transactionService.list(userId), profileService.avatar(userId).catch(() => undefined)])
      if (identity.current !== userId || request !== generation.current) return
      const data: AccountSnapshot = {
        state: { version: 1, authenticated: true, profile: { alias: personal.profile.full_name, avatarSrc, tutorialComplete: Boolean(personal.investor.tutorial_completed_at), risk: personal.investor.risk_tolerance as DemoProfile['risk'], investorType: personal.investor.investor_type as DemoProfile['investorType'], complete: personal.investor.onboarding_completed }, cashIdr: Number(wallet.available_balance), reservedCashIdr: Number(wallet.reserved_balance), holdings: holdings.map(h => { if (!h.symbol) throw new ServiceError('Portfolio data is incomplete.'); return { ticker: h.symbol, microUnits: Math.round(Number(h.quantity)*1000000), costIdr: Number(h.total_cost) } }), orders: recent.rows.map(t => operation(t)) },
        equities, methods: methods.map(m => ({ id: m.code, name: m.name })), rules, syncedAt: new Date().toISOString(),
      }
      failures.current = 0
      setAccount({ userId, data, error: null, loading: false })
    } catch (error) {
      if (identity.current === userId && request === generation.current) {
        failures.current++
        setAccount(s => ({ ...s, userId, loading: false, error: friendlyError(error) }))
      }
    }
  }, [userId])
  const refresh = useCallback(async (afterMutation = false) => {
    if (!userId || identity.current !== userId) return
    const pending = read.current
    if (pending?.userId === userId) {
      await pending.promise
      if (!afterMutation || identity.current !== userId) return
      if (read.current?.userId === userId) return read.current.promise
    }
    const promise = readSnapshot()
    read.current = { userId, promise }
    try { await promise }
    finally { if (read.current?.promise === promise) read.current = undefined }
  }, [readSnapshot, userId])
  const syncing = useRef(false)
  const syncFailures = useRef(0)
  const syncAllocation = useEffectEvent(async () => {
    if (!session || syncing.current || account.userId !== userId || !account.data?.state.reservedCashIdr) return
    const receiptId = window.location.pathname.match(/^\/(?:processing|transactions)\/([^/]+)$/)?.[1]
    if (account.data.state.orders.some(order => order.id === receiptId && order.settlementMode === 'blockchain' && order.status === 'pending')) return
    syncing.current = true
    try {
      await allocationAction(session.access_token, undefined, 'sync')
      syncFailures.current = 0
    } catch { syncFailures.current++ }
    finally { syncing.current = false }
  })
  useEffect(() => {
    failures.current = 0
    syncFailures.current = 0
    // Financial snapshots from the former prototype are never imported into accounts.
    try { localStorage.removeItem('stockenize-demo-v1') } catch { /* Storage can be disabled. */ }
    let active = true
    queueMicrotask(() => {
      if (!active) return
      if (userId) void refresh()
      else setAccount({ data: null, error: null, loading: false })
    })
    const readVisible = async () => {
      if (document.visibilityState !== 'visible' || !navigator.onLine) return
      if (syncFailures.current === 0 || Date.now() >= retryAfter) {
        await syncAllocation()
        retryAfter = Date.now() + 15_000 * 2 ** Math.min(syncFailures.current, 3)
      }
      if (active) await refresh()
    }
    let retryAfter = 0
    const readAgain = () => { void readVisible() }
    let timer: number
    const poll = async () => {
      if (!active) return
      await readVisible()
      if (active) timer = window.setTimeout(poll, 30_000 * 2 ** Math.min(failures.current, 3))
    }
    if (userId) timer = window.setTimeout(poll, 30_000)
    document.addEventListener('visibilitychange', readAgain)
    window.addEventListener('online', readAgain)
    window.addEventListener('focus', readAgain)
    return () => { active = false; window.clearTimeout(timer); document.removeEventListener('visibilitychange', readAgain); window.removeEventListener('online', readAgain); window.removeEventListener('focus', readAgain) }
  }, [refresh,userId])
  const run = useCallback(async <T,>(action: () => Promise<T>): Promise<T> => {
    requireOnline()
    if (!userId || identity.current !== userId) throw new ServiceError('Please sign in again.')
    if (mutation.current) throw new ServiceError('Another request is in progress. Please wait.')
    mutation.current = true; setBusy(true)
    try { return await action() } finally { mutation.current = false; setBusy(false) }
  }, [userId])
  const saveProfile = useCallback(async (changes: ProfileUpdate) => run(async () => {
    if (!userId || account.userId !== userId || !account.data) throw new ServiceError('Reload your account and try again.')
    await profileService.update(userId, changes, account.data.state.profile)
    await refresh(true)
  }), [run, userId, account.userId, account.data, refresh])
  const completeTutorial = useCallback(async () => {
    if (!userId || identity.current !== userId) return
    await profileService.completeTutorial(userId)
    await refresh(true)
  }, [userId, refresh])
  const saveAvatar = useCallback(async (file: File | null) => run(async () => {
    await profileService.updateAvatar(userId!, file)
    await refresh(true)
  }), [run, userId, refresh])
  const submit = useCallback(async (command: Submission) => run(async () => { const t = await orderService.create(command); await refresh(true); return t.id }), [run,refresh])
  const execute = useCallback(async (id: string) => run(async () => { await orderService.execute(id); const result = await transactionService.get(id); await refresh(true); return result }), [run,refresh])
  const snapshot = userId && account.userId === userId ? account.data : null
  return <DemoContext.Provider value={{ snapshot, loading: Boolean(userId) && (account.userId !== userId || account.loading), error: account.userId === userId ? account.error : null, busy, refresh, saveAvatar, completeTutorial, profile: saveProfile, submit, execute }}>{children}</DemoContext.Provider>
}
