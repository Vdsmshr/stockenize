import { client } from '../lib/supabase'
import { check, ServiceError } from './errors'
import type { Row } from '../types/database.types'
import type { DemoOrder } from '../types/runtime'

export function operation(t: Row<'transactions'>, order?: Row<'orders'>, request?: Row<'top_up_requests'>, symbol?: string, method?: string): DemoOrder {
  return { id: t.id, kind: t.transaction_type === 'purchase' ? 'buy' : 'top-up', ticker: symbol, amountIdr: Number(order?.subtotal ?? t.amount), priceIdr: Number(order?.unit_price ?? 0), feeIdr: Number(order?.fee ?? 0), microUnits: Math.round(Number(order?.quantity ?? 0)*1000000), method: method ?? (order ? 'cash-wallet' : 'payment'), outcome: t.simulate_failure ? 'failed' : 'success', status: t.status === 'completed' ? 'success' : t.status === 'failed' || t.status === 'cancelled' ? 'failed' : 'pending', createdAt: t.created_at, failureCode: t.failure_code ?? (request?.status === 'cancelled' ? 'CANCELLED' : null) }
}
export const transactionService = {
  async list(userId: string, page=0, status='all', ascending=false) {
    let query = client().from('transactions').select('*',{count:'exact'}).eq('user_id',userId).order('created_at',{ascending}).order('id',{ascending}).range(page*20,page*20+19)
    if (status === 'completed' || status === 'failed' || status === 'pending') query = query.eq('status',status)
    const result = await query
    return { rows: check(result), count: result.count ?? 0 }
  },
  async get(id: string): Promise<DemoOrder> {
    const t = check(await client().from('transactions').select('*').eq('id',id).single())
    if (!t || !['purchase','top_up'].includes(t.transaction_type)) throw new ServiceError('This transaction type has no investment receipt.')
    if (t.transaction_type === 'purchase') {
      const o = check(await client().from('orders').select('*').eq('transaction_id',id).single())
      const e = check(await client().from('equities').select('symbol').eq('id',o.equity_id).single())
      return operation(t,o,undefined,e.symbol)
    }
    const r = check(await client().from('top_up_requests').select('*').eq('transaction_id',id).single())
    const m = check(await client().from('payment_methods').select('code').eq('id',r.payment_method_id).single())
    return operation(t,undefined,r,undefined,m.code)
  },
}
