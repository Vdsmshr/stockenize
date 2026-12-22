import { createContext, useContext } from 'react'
import type { ProfileUpdate } from '../services/profile.service'
import type { DemoOrder, DemoState, RuntimeEquity, Submission, TradingRules } from '../types/runtime'
export interface AccountSnapshot { state: DemoState; equities: RuntimeEquity[]; methods: { id: string; name: string }[]; rules: TradingRules; syncedAt: string }
export interface DemoContextValue {
  snapshot: AccountSnapshot | null
  loading: boolean
  error: string | null
  busy: boolean
  refresh: () => Promise<void>
  completeTutorial: () => Promise<void>
  saveAvatar: (file: File | null) => Promise<void>
  profile: (changes: ProfileUpdate) => Promise<void>
  submit: (command: Submission) => Promise<string>
  execute: (id: string) => Promise<DemoOrder>
}
export const DemoContext = createContext<DemoContextValue | null>(null)
export function useAccount() { const value = useContext(DemoContext); if (!value) throw new Error('AccountProvider required'); return value }
export function useDemo() {
  const value = useAccount()
  if (!value.snapshot) throw new Error('Account data must be loaded by the route guard')
  return { ...value, ...value.snapshot }
}
