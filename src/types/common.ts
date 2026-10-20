/** Integer rupiah amounts; percentages use percentage points (1.24 means 1.24%). */
export type IdrAmount = number
export type Ticker = 'BBCA' | 'BBRI' | 'TLKM' | 'GOTO'
export type Industry = 'banking' | 'technology' | 'energy' | 'consumer' | 'infrastructure'
export type ScreenId =
  | 'splash_welcome' | 'login' | 'investor_profile_onboarding'
  | 'home_dashboard' | 'market_explore' | 'stock_detail_bbca' | 'portfolio'
  | 'buy_fractional_token' | 'review_purchase' | 'processing_purchase'
  | 'purchase_success' | 'insufficient_balance' | 'add_funds' | 'transaction_failed'

export interface ScreenReference {
  screen: ScreenId
  html: string
  screenshot: string
  /** Source discrepancies retained for faithful rendering, never pricing rules. */
  notes: readonly string[]
}

export interface ActionData {
  id: string
  label: string
  icon?: string
  target?: ScreenId
}

export interface ImageData {
  src: string
  alt: string
}

export interface ChartPoint {
  label: string
  value: number
}

export interface InvestorData {
  id: string
  fullName: string
  greetingName: string
  email: string
  tier: 'retail' | 'institutional'
  kycStatus: 'verified' | 'pending'
  avatar: ImageData
}

export interface EquityData {
  ticker: Ticker
  name: string
  legalName: string
  industry: Industry
  categoryLabel: string
  assetClass: 'RWA-EQ' | 'TECH'
  priceIdr: IdrAmount
  dailyChangePercent: number
  minimumInvestmentIdr: IdrAmount
  /** Display estimate supplied by the reference, not calculated token pricing. */
  minimumTokensDisplay: string
  contractDisplay: string
  logo: ImageData
  sparkline: readonly number[]
}

export interface HoldingData {
  ticker: Ticker
  name: string
  units: number
  averagePriceIdr: IdrAmount
  marketValueIdr: IdrAmount
  gainPercent: number
  unrealizedGainIdr?: IdrAmount
  unitsLabel: string
  newestBuyUnits?: number
  contractDisplay?: string
}

export interface PaymentMethodData {
  id: 'cash-wallet' | 'bca-va' | 'mandiri-va' | 'manual-transfer' | 'connected-bank'
  name: string
  description: string
  icon: string
  feeIdr: IdrAmount
  badge?: string
}

export interface OrderSnapshot {
  id: string
  ticker: 'BBCA'
  investmentIdr: IdrAmount
  spotPriceIdr: IdrAmount
  allocatedUnits: number
  allocatedUnitsDisplay: string
  feePercent: number
  feeIdr: IdrAmount
  totalDebitIdr: IdrAmount
  paymentMethodId: PaymentMethodData['id']
}

export interface TabData {
  id: 'home' | 'market' | 'portfolio' | 'activity' | 'profile'
  label: string
  icon: string
}

export interface BenefitData {
  icon: string
  title: string
  description: string
}

export interface AllocationData {
  label: string
  percent: number
}
