import { client } from '../lib/supabase'
import { check } from './errors'
export const walletService = { async get(userId: string) { return check(await client().from('v_wallet_balances').select('*').eq('user_id',userId).eq('currency','IDR').single()) } }
export const portfolioService = { async holdings(userId: string) { return check(await client().from('v_portfolio_holdings').select('*').eq('user_id',userId)) } }
export const paymentService = { async list() { return check(await client().from('payment_methods').select('*').eq('is_active',true).order('name')) } }
