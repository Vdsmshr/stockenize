import type { DemoState } from '../types/runtime'
import type { Ticker } from '../types/common'

// Historical local-prototype fixtures only. Never import financial seeds into
// the Supabase-backed UI. Current runtime data comes from src/services.
interface RuntimeEquity { ticker: Ticker; name: string; legalName: string; industry: string; categoryLabel: string; priceIdr: number; dailyChangePercent: number; minimumInvestmentIdr: number; sparkline: readonly number[] }
export const equities: readonly RuntimeEquity[] = [
  { ticker: 'BBCA', name: 'Bank Central Asia', legalName: 'PT Bank Central Asia Tbk', industry: 'banking', categoryLabel: 'Banking & Finance', priceIdr: 8750, dailyChangePercent: 1.24, minimumInvestmentIdr: 10000, sparkline: [8620, 8624, 8640, 8670, 8710, 8735, 8728, 8750] },
  { ticker: 'BBRI', name: 'Bank Rakyat Indonesia', legalName: 'PT Bank Rakyat Indonesia (Persero) Tbk', industry: 'banking', categoryLabel: 'Banking & Microfinance', priceIdr: 4120, dailyChangePercent: .82, minimumInvestmentIdr: 10000, sparkline: [4086, 4090, 4093, 4099, 4105, 4110, 4116, 4120] },
  { ticker: 'TLKM', name: 'Telkom Indonesia', legalName: 'PT Telkom Indonesia Tbk', industry: 'infrastructure', categoryLabel: 'Telecommunication', priceIdr: 2950, dailyChangePercent: -.31, minimumInvestmentIdr: 10000, sparkline: [2959, 2958, 2956, 2955, 2952, 2951, 2952, 2950] },
  { ticker: 'GOTO', name: 'GoTo Gojek Tokopedia', legalName: 'PT GoTo Gojek Tokopedia Tbk', industry: 'technology', categoryLabel: 'Technology & Platform', priceIdr: 50, dailyChangePercent: 1.05, minimumInvestmentIdr: 10000, sparkline: [48, 48.1, 48.6, 49.2, 49.8, 49.4, 49.7, 50] },
]
export const filters = ['all', 'banking', 'technology', 'energy', 'consumer', 'infrastructure'].map(id => ({ id, label: id[0].toUpperCase() + id.slice(1) }))
export const bottomTabs = [
  { id: 'home', label: 'Home', icon: 'grid_view' }, { id: 'market', label: 'Market', icon: 'trending_up' },
  { id: 'portfolio', label: 'Portfolio', icon: 'pie_chart' }, { id: 'activity', label: 'Activity', icon: 'swap_horiz' }, { id: 'profile', label: 'Profile', icon: 'person' },
]
export const methods = [
  { id: 'bca-va', name: 'BCA Virtual Account' },
  { id: 'mandiri-va', name: 'Mandiri Virtual Account' },
  { id: 'manual-transfer', name: 'Bank transfer' },
] as const
export const createInitialState = (): DemoState => ({
  version: 1, authenticated: false,
  profile: { alias: 'Demo Investor', risk: 'moderate', investorType: 'individual', complete: false },
  cashIdr: 1500000,
  holdings: [
    { ticker: 'BBCA', microUnits: 35000000, costIdr: 301700 },
    { ticker: 'BBRI', microUnits: 10000000, costIdr: 40500 },
    { ticker: 'GOTO', microUnits: 12500000, costIdr: 650 },
  ],
  orders: [],
})
