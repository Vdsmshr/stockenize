import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../types/database.types.ts'
import { check, requireOnline, ServiceError } from './errors.ts'
import type { PurchaseQuote, Submission } from '../types/runtime.ts'

export function createOrderService(getClient: () => SupabaseClient<Database>) {
  return {
    async quote(symbol: string, amount: number): Promise<PurchaseQuote> {
      requireOnline()
      const q = check(await getClient().rpc('quote_purchase',{p_symbol:symbol,p_amount:amount}))
      if(!q || typeof q!=='object' || Array.isArray(q)) throw new ServiceError('A valid quote could not be retrieved.')
      const values=[q.fee,q.total_amount,q.quantity,q.unit_price,q.subtotal].map(Number)
      if(!values.every(Number.isFinite)) throw new ServiceError('A valid quote could not be retrieved.')
      return {feeIdr:values[0],totalIdr:values[1],microUnits:Math.round(values[2]*1000000),priceIdr:values[3],amountIdr:values[4]}
    },
    async create(command: Submission) {
      requireOnline()
      // PostgREST exposes composite-returning functions as a row resource.
      // Explicit object representation is required even for a scalar SQL row.
      if (command.kind === 'buy') {
        const args = { p_symbol: command.ticker ?? '', p_amount: command.amountIdr, p_idempotency_key: command.id, p_simulate_failure: command.outcome === 'failed' }
        if (command.quote) return check(await getClient().rpc('create_reviewed_purchase_order', {
          ...args, p_price: command.quote.priceIdr, p_fee: command.quote.feeIdr,
        }).single())
        return check(await getClient().rpc('create_purchase_order', args).single())
      }
      return check(await getClient().rpc('create_demo_top_up',{p_amount:command.amountIdr,p_payment_code:command.method,p_idempotency_key:command.id,p_simulate_failure:command.outcome==='failed'}).single())
    },
    async execute(id: string) {requireOnline();return check(await getClient().rpc('execute_transaction',{p_transaction_id:id}).single())},
  }
}
