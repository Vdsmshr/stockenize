import { client } from '../lib/supabase'
import { check, ServiceError } from './errors'
import type { RuntimeEquity, TradingRules } from '../types/runtime'
export const marketService = {
  async list(): Promise<RuntimeEquity[]> {
    const [market, history] = await Promise.all([
      client().from('v_equity_market_summary').select('*').order('symbol'),
      client().from('equity_price_history').select('*').order('recorded_at').limit(1000),
    ])
    const samples = check(history)
    return check(market).map(e => {
      if (!e.id || !e.symbol || !e.display_name || !e.company_name || !e.sector) throw new ServiceError('Market data is incomplete. Please retry.')
      return { id: e.id, ticker: e.symbol, name: e.display_name, legalName: e.company_name, industry: e.sector.toLowerCase(), categoryLabel: e.sector, priceIdr: Number(e.current_price), dailyChangePercent: Number(e.daily_change_percent), minimumInvestmentIdr: Number(e.minimum_purchase_amount), sparkline: samples.filter(p => p.equity_id === e.id).slice(-30).map(p => Number(p.price)), dataLabel: e.data_label ?? 'Simulated prices', isActive: e.is_active === true }
    })
  },
  async settings(): Promise<TradingRules> {
    const rows = check(await client().from('app_settings').select('*'))
    const value = rows.find(s => s.key === 'trading_rules')?.value
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new ServiceError('Trading settings are missing. Complete database setup.')
    const feeBps = Number(value.fee_bps), minimum = Number(value.minimum_amount), walletCap = Number(value.wallet_cap)
    if (![feeBps, minimum, walletCap].every(Number.isSafeInteger) || feeBps < 0 || feeBps > 1000 || minimum < 10000 || walletCap > 100000000 || walletCap < minimum) throw new ServiceError('Trading settings are invalid. Contact the project administrator.')
    return { feeBps, minimum, walletCap, demoEnabled: rows.find(s => s.key === 'demo_enabled')?.value === true,
      blockchainEnabled: rows.find(s => s.key === 'blockchain_enabled')?.value === true }
  },
}
