export interface DemoProfile {
  alias: string
  risk: 'conservative' | 'moderate' | 'aggressive'
  investorType: 'individual' | 'corporate'
  complete: boolean
}
export interface Position { ticker: string; microUnits: number; costIdr: number }
export interface DemoOrder {
  id: string
  kind: 'buy' | 'top-up'
  ticker?: string
  amountIdr: number
  priceIdr: number
  feeIdr: number
  microUnits: number
  method: string
  outcome: 'success' | 'failed'
  status: 'pending' | 'success' | 'failed'
  createdAt: string
  failureCode?: string | null
}
export interface RuntimeEquity {
  id: string; ticker: string; name: string; legalName: string; industry: string; categoryLabel: string
  priceIdr: number; dailyChangePercent: number; minimumInvestmentIdr: number; sparkline: readonly number[]; dataLabel: string; isActive: boolean
}
export interface TradingRules { feeBps: number; minimum: number; walletCap: number; demoEnabled: boolean }
export interface Submission { id: string; kind: 'buy' | 'top-up'; ticker?: string; amountIdr: number; method: string; outcome: 'success' | 'failed' }
export interface PurchaseQuote { feeIdr: number; totalIdr: number; microUnits: number; priceIdr: number; amountIdr: number }
export interface DemoState {
  version: 1
  authenticated: boolean
  profile: DemoProfile
  cashIdr: number
  holdings: Position[]
  orders: DemoOrder[]
}
