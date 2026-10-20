import type {
  ActionData, AllocationData, BenefitData, ChartPoint, EquityData, HoldingData,
  IdrAmount, ImageData, Industry, InvestorData, OrderSnapshot, PaymentMethodData,
  ScreenReference, TabData,
} from './common'

export interface SplashWelcomeData {
  reference: ScreenReference
  brandName: string
  prototypeBadge: string
  hero: ImageData
  trustBadges: readonly string[]
  headline: string
  description: string
  minimumInvestmentIdr: IdrAmount
  benefits: readonly BenefitData[]
  actions: readonly ActionData[]
  disclaimer: string
}

export interface LoginData {
  reference: ScreenReference
  heading: string
  description: string
  securityBadge: string
  email: { label: string; initialValue: string; placeholder: string; statusLabel: string }
  password: { label: string; placeholder: string; maskedPreview: string }
  vault: { name: string; ledgerId: string; apyPercent: number }
  biometric: { label: string; successTitle: string; successDescription: string }
  actions: readonly ActionData[]
}

export interface InvestorTypeOption {
  id: 'individual' | 'corporate'
  label: string
  description: string
  icon: string
}

export interface RiskProfileOption {
  id: 'conservative' | 'moderate' | 'aggressive'
  label: string
  badge: string
  description: string
  icon: string
}

export interface InvestorProfileOnboardingData {
  reference: ScreenReference
  step: number
  totalSteps: number
  title: string
  heading: string
  description: string
  nameField: { label: string; initialValue: string; placeholder: string; screenshotValue: string }
  nationality: { code: 'ID'; label: string; badge: string }
  investorTypes: readonly InvestorTypeOption[]
  selectedInvestorType: InvestorTypeOption['id']
  riskProfiles: readonly RiskProfileOption[]
  selectedRiskProfile: RiskProfileOption['id']
  readyState: { title: string; badge: string; description: string; verificationLabel: string }
  continueAction: ActionData
  privacyCopy: string
}

export interface HomeDashboardData {
  reference: ScreenReference
  investor: InvestorData
  greeting: string
  networkLabel: string
  portfolio: {
    totalValueIdr: IdrAmount; gainIdr: IdrAmount; gainPercent: number
    compositionLabel: string; rangeLabel: string; chart: readonly ChartPoint[]
  }
  quickActions: readonly ActionData[]
  dividend: { title: string; amountIdr: IdrAmount; ticker: 'BBCA'; status: 'claimed'; description: string }
  holdings: readonly HoldingData[]
  marketStatus: string
  marketPulse: readonly EquityData[]
  education: { title: string; heading: string; description: string; contractDisplay: string; action: ActionData }
  tabs: readonly TabData[]
  activeTab: 'home'
}

export interface MarketExploreData {
  reference: ScreenReference
  title: string
  description: string
  marketBadge: string
  search: { initialQuery: string; placeholder: string }
  filters: readonly { id: Industry | 'all'; label: string }[]
  selectedFilter: Industry | 'all'
  composite: { name: string; ticker: string; description: string; value: number; changePercent: number }
  totalListingsLabel: number
  equities: readonly EquityData[]
  emptyState: { title: string; description: string; resetLabel: string }
  custody: { title: string; description: string }
  tradeLabel: string
  tabs: readonly TabData[]
  activeTab: 'market'
}

export type ChartRange = '1D' | '1W' | '1M' | '6M' | '1Y'

export interface StockDetailBbcaData {
  reference: ScreenReference
  title: string
  equity: EquityData
  dailyChangeIdr: IdrAmount
  volume24hIdr: IdrAmount
  sessionLabel: string
  ranges: readonly ChartRange[]
  selectedRange: ChartRange
  charts: Readonly<Record<ChartRange, readonly ChartPoint[]>>
  isFavorite: boolean
  position: HoldingData
  remainingAllocationTokens: number
  sharesPerToken: number
  shareClass: string
  custodian: string
  ownership: readonly AllocationData[]
  contract: { display: string; copyValue: string }
  fundamentals: { index: string; sector: string; marketCapIdr: IdrAmount; dividendYieldPercent: number; peRatio: number; description: string }
  disclosure: string
  actions: readonly ActionData[]
}

export interface PortfolioData {
  reference: ScreenReference
  title: string
  tierLabel: string
  settlementNotice: { title: string; description: string; addedUnits: number; dismissible: boolean }
  overview: {
    valueIdr: IdrAmount; changeIdr: IdrAmount; changePercent: number; rangeLabel: string
    investedIdr: IdrAmount; totalGainIdr: IdrAmount; totalGainPercent: number
    cashBalanceIdr: IdrAmount; chart: readonly ChartPoint[]; auditBadge: string
  }
  allocation: readonly AllocationData[]
  holdings: readonly HoldingData[]
  sortLabel: string
  syncLabel: string
  custody: { title: string; description: string; blockNumber: number; action: ActionData }
  tabs: readonly TabData[]
  activeTab: 'portfolio'
}

export interface BuyFractionalTokenData {
  reference: ScreenReference
  title: string
  equity: EquityData
  explanation: { title: string; description: string }
  amountPrompt: string
  minimumInvestmentIdr: IdrAmount
  presetAmountsIdr: readonly IdrAmount[]
  availableBalanceIdr: IdrAmount
  order: OrderSnapshot
  allocationFormulaDisplay: string
  paymentMethods: readonly PaymentMethodData[]
  selectedPaymentMethod: PaymentMethodData['id']
  reviewAction: ActionData
  disclaimer: string
}

export interface ReviewPurchaseData {
  reference: ScreenReference
  title: string
  step: number
  totalSteps: number
  equity: EquityData
  order: OrderSnapshot
  quoteLockSeconds: number
  quoteSecondsRemaining: number
  contractDisplay: string
  allocationPercentDisplay: number
  availableBalanceIdr: IdrAmount
  paymentSourceLabel: string
  slippageTolerancePercent: number
  slippageDisclosure: string
  terms: { initiallyAccepted: boolean; copy: string }
  securityLabels: readonly string[]
  actions: readonly ActionData[]
}

export interface ProcessingStepData {
  id: 'validation' | 'payment' | 'allocation' | 'portfolio'
  label: string
  description: string
  status: 'complete' | 'processing' | 'pending'
  transactionHashDisplay?: string
}

export interface ProcessingPurchaseData {
  reference: ScreenReference
  brandLabel: string
  heading: string
  description: string
  order: OrderSnapshot
  steps: readonly ProcessingStepData[]
  warning: string
  statusLabel: string
}

export interface PurchaseSuccessData {
  reference: ScreenReference
  heading: string
  description: string
  blockNumber: number
  order: OrderSnapshot
  issuer: string
  assetLabel: string
  paymentSourceLabel: string
  settlementStatus: 'completed'
  custodyLabel: string
  transactionHash: { display: string; mockFullValue: string }
  actions: readonly ActionData[]
}

export interface InsufficientBalanceData {
  reference: ScreenReference
  heading: string
  description: string
  order: OrderSnapshot
  issuer: string
  assetToken: string
  availableCashIdr: IdrAmount
  shortfallIdr: IdrAmount
  topUp: { methodId: 'bca-va'; label: string; virtualAccount: string; feeIdr: IdrAmount; minimumDepositIdr: IdrAmount }
  reservation: { title: string; secondsRemaining: number; autofill: boolean }
  actions: readonly ActionData[]
}

export interface AddFundsData {
  reference: ScreenReference
  title: string
  wallet: { balanceIdr: IdrAmount; currency: 'IDR'; vaultId: string; statusLabel: string }
  amountPrompt: string
  minimumDepositIdr: IdrAmount
  presetAmountsIdr: readonly IdrAmount[]
  amountIdr: IdrAmount
  paymentMethods: readonly PaymentMethodData[]
  selectedPaymentMethod: PaymentMethodData['id']
  summary: { transferIdr: IdrAmount; feeIdr: IdrAmount; totalIdr: IdrAmount; feeBadge: string }
  settlementCopy: string
  securityLabels: readonly string[]
  continueAction: ActionData
}

export interface TransactionFailedData {
  reference: ScreenReference
  badge: string
  heading: string
  description: string
  order: OrderSnapshot
  reason: 'slippage-guard'
  safety: { title: string; description: string; deductedIdr: IdrAmount; protectedAmountIdr: IdrAmount; availableBalanceIdr: IdrAmount }
  slippage: { limitPercent: number; targetPriceIdr: IdrAmount; livePriceIdr: IdrAmount; changeIdr: IdrAmount; changePercent: number; explanation: string }
  orderReference: string
  exchangeTimestampIso: string
  exchangeTimestampDisplay: string
  executionVenue: string
  guidance: string
  actions: readonly ActionData[]
}
