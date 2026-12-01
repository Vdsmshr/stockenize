// Historical local-prototype regression fixture. No current UI imports this
// ledger or its persistence parser; PostgreSQL RPCs own all account mutations.
import type { DemoOrder, DemoState } from '../types/runtime.ts'
import { MAX_AMOUNT, validAmount, validPurchaseAmount, quote } from './finance.ts'

export function enqueue(state: DemoState, order: DemoOrder): DemoState {
  if (!state.authenticated || !state.profile.complete || state.orders.some(o => o.id === order.id) || state.orders.some(o => o.status === 'pending') || !validOrder(order) || order.status !== 'pending') return state
  return { ...state, orders: [...state.orders, order] }
}
export function settle(state: DemoState, id: string): DemoState {
  const order = state.orders.find(o => o.id === id)
  if (!order || order.status !== 'pending') return state
  const total = order.amountIdr + order.feeIdr
  const success = order.outcome === 'success' && (order.kind === 'top-up' ? state.cashIdr + order.amountIdr <= MAX_AMOUNT : state.cashIdr >= total)
  const orders = state.orders.map(o => o.id === id ? { ...o, status: success ? 'success' as const : 'failed' as const } : o)
  if (!success) return { ...state, orders }
  if (order.kind === 'top-up') return { ...state, orders, cashIdr: state.cashIdr + order.amountIdr }
  const old = state.holdings.find(h => h.ticker === order.ticker)
  if (!order.ticker) return state
  const position = { ticker: order.ticker, microUnits: (old?.microUnits ?? 0) + order.microUnits, costIdr: (old?.costIdr ?? 0) + order.amountIdr }
  return { ...state, orders, cashIdr: state.cashIdr - total, holdings: [...state.holdings.filter(h => h.ticker !== order.ticker), position] }
}
const record = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const integer = (v: unknown): v is number => Number.isSafeInteger(v) && typeof v === 'number' && v >= 0
const oneOf = (v: unknown, options: readonly string[]) => typeof v === 'string' && options.includes(v)
const ticker = (v: unknown) => oneOf(v, ['BBCA', 'BBRI', 'TLKM', 'GOTO'])
function validOrder(v: unknown): v is DemoOrder {
  if (!record(v) || typeof v.id !== 'string' || !/^[\w-]{1,100}$/.test(v.id) || !validAmount(Number(v.amountIdr)) || typeof v.amountIdr !== 'number' || !integer(v.priceIdr) || !integer(v.feeIdr) || !integer(v.microUnits) || typeof v.createdAt !== 'string' || !Number.isFinite(Date.parse(v.createdAt)) || !oneOf(v.status, ['pending', 'success', 'failed']) || !oneOf(v.outcome, ['success', 'failed'])) return false
  if (v.kind === 'top-up') return oneOf(v.method, ['bca-va', 'mandiri-va', 'manual-transfer']) && v.feeIdr === 0 && v.priceIdr === 0 && v.microUnits === 0 && v.ticker === undefined
  if (v.kind !== 'buy' || !validPurchaseAmount(v.amountIdr) || !ticker(v.ticker) || v.method !== 'cash-wallet' || v.priceIdr <= 0) return false
  const q = quote(v.amountIdr, v.priceIdr)
  return v.feeIdr === q.feeIdr && v.microUnits === q.microUnits
}
export function parseStored(raw: string | null): DemoState | null {
  try {
    const v: unknown = JSON.parse(raw ?? 'null')
    if (!record(v) || v.version !== 1 || typeof v.authenticated !== 'boolean' || !record(v.profile) || typeof v.profile.alias !== 'string' || v.profile.alias.length < 2 || v.profile.alias.length > 40 || !oneOf(v.profile.risk, ['conservative', 'moderate', 'aggressive']) || !oneOf(v.profile.investorType, ['individual', 'corporate']) || typeof v.profile.complete !== 'boolean' || !integer(v.cashIdr) || v.cashIdr > MAX_AMOUNT || !Array.isArray(v.holdings) || !Array.isArray(v.orders)) return null
    if (!v.holdings.every(h => record(h) && ticker(h.ticker) && integer(h.microUnits) && integer(h.costIdr)) || new Set(v.holdings.map(h => h.ticker)).size !== v.holdings.length || !v.orders.every(validOrder) || new Set(v.orders.map(o => o.id)).size !== v.orders.length || v.orders.filter(o => o.status === 'pending').length > 1) return null
    // Whitelist persisted fields; discard unknown properties, including accidental credentials.
    return { version: 1, authenticated: v.authenticated, profile: { alias: v.profile.alias, risk: v.profile.risk as DemoState['profile']['risk'], investorType: v.profile.investorType as DemoState['profile']['investorType'], complete: v.profile.complete }, cashIdr: v.cashIdr, holdings: v.holdings.map(h => ({ ticker: h.ticker, microUnits: h.microUnits, costIdr: h.costIdr })), orders: v.orders.map(o => ({ id: o.id, kind: o.kind, ...(o.ticker ? { ticker: o.ticker } : {}), amountIdr: o.amountIdr, priceIdr: o.priceIdr, feeIdr: o.feeIdr, microUnits: o.microUnits, method: o.method, outcome: o.outcome, status: o.status, createdAt: o.createdAt })) }
  } catch { return null }
}
