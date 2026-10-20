import type { EquityData, HoldingData, InvestorData, OrderSnapshot, PaymentMethodData, TabData } from '../types'
import { designAssets } from './assets'

export const investor = {
  "id": "ID-JKT-098",
  "fullName": "Gregorio Hansel",
  "greetingName": "John",
  "email": "gregorio.hansel@email.com",
  "tier": "retail",
  "kycStatus": "verified",
  "avatar": designAssets.investorPortrait
} as const satisfies InvestorData

export const bbcaEquity = {
  "ticker": "BBCA",
  "name": "Bank Central Asia",
  "legalName": "PT Bank Central Asia Tbk",
  "industry": "banking",
  "categoryLabel": "Banking & Finance",
  "assetClass": "RWA-EQ",
  "priceIdr": 8750,
  "dailyChangePercent": 1.24,
  "minimumInvestmentIdr": 10000,
  "minimumTokensDisplay": "0.0011 Token",
  "contractDisplay": "0x8B...750A",
  "logo": designAssets.equityLogos.BBCA,
  "sparkline": [
    8620,
    8624,
    8640,
    8670,
    8710,
    8735,
    8728,
    8750
  ]
} as const satisfies EquityData

export const bbriEquity = {
  "ticker": "BBRI",
  "name": "Bank Rakyat Indonesia",
  "legalName": "PT Bank Rakyat Indonesia (Persero) Tbk",
  "industry": "banking",
  "categoryLabel": "Banking & Microfinance",
  "assetClass": "RWA-EQ",
  "priceIdr": 4120,
  "dailyChangePercent": 0.82,
  "minimumInvestmentIdr": 10000,
  "minimumTokensDisplay": "0.0024 Token",
  "contractDisplay": "0x3D...4120",
  "logo": designAssets.equityLogos.BBRI,
  "sparkline": [
    4086,
    4090,
    4093,
    4099,
    4105,
    4110,
    4116,
    4120
  ]
} as const satisfies EquityData

export const tlkmEquity = {
  "ticker": "TLKM",
  "name": "Telkom Indonesia",
  "legalName": "PT Telkom Indonesia Tbk",
  "industry": "infrastructure",
  "categoryLabel": "Telecommunication",
  "assetClass": "RWA-EQ",
  "priceIdr": 2950,
  "dailyChangePercent": -0.31,
  "minimumInvestmentIdr": 10000,
  "minimumTokensDisplay": "0.0034 Token",
  "contractDisplay": "0x9F...2950",
  "logo": designAssets.equityLogos.TLKM,
  "sparkline": [
    2959,
    2958,
    2956,
    2955,
    2952,
    2951,
    2952,
    2950
  ]
} as const satisfies EquityData

export const gotoEquity = {
  "ticker": "GOTO",
  "name": "GoTo Gojek Tokopedia",
  "legalName": "PT GoTo Gojek Tokopedia Tbk",
  "industry": "technology",
  "categoryLabel": "Technology & Platform",
  "assetClass": "TECH",
  "priceIdr": 50,
  "dailyChangePercent": 1.05,
  "minimumInvestmentIdr": 10000,
  "minimumTokensDisplay": "200 Tokens",
  "contractDisplay": "0x1E...0050",
  "logo": designAssets.equityLogos.GOTO,
  "sparkline": [
    48,
    48.1,
    48.6,
    49.2,
    49.8,
    49.4,
    49.7,
    50
  ]
} as const satisfies EquityData

export const cashWalletPayment = {
  "id": "cash-wallet",
  "name": "Stokenize Cash Vault",
  "description": "Instant Settlement • Balance Rp 1.500.000",
  "icon": "savings",
  "feeIdr": 0
} as const satisfies PaymentMethodData

export const bcaVirtualAccountPayment = {
  "id": "bca-va",
  "name": "BCA Virtual Account",
  "description": "Instant verification · 24/7",
  "icon": "account_balance",
  "feeIdr": 0,
  "badge": "POPULAR"
} as const satisfies PaymentMethodData

export const topUpPaymentMethods = [
  {
    "id": "bca-va",
    "name": "BCA Virtual Account",
    "description": "Instant verification · 24/7",
    "icon": "account_balance",
    "feeIdr": 0,
    "badge": "POPULAR"
  },
  {
    "id": "mandiri-va",
    "name": "Mandiri Virtual Account",
    "description": "Instant automated confirmation",
    "icon": "account_balance",
    "feeIdr": 0
  },
  {
    "id": "manual-transfer",
    "name": "Bank Transfer (Manual Check)",
    "description": "Any Indonesian bank · 5–15 mins",
    "icon": "account_balance",
    "feeIdr": 0
  },
  {
    "id": "connected-bank",
    "name": "Connected Bank Account",
    "description": "Direct Debit via BI-FAST",
    "icon": "credit_card",
    "feeIdr": 0,
    "badge": "ONE-CLICK"
  }
] as const satisfies readonly PaymentMethodData[]

export const purchaseOrder = {
  "id": "ORD-BBCA-9812",
  "ticker": "BBCA",
  "investmentIdr": 100000,
  "spotPriceIdr": 8750,
  "allocatedUnits": 0.0114,
  "allocatedUnitsDisplay": "0.0114 BBCA",
  "feePercent": 0.5,
  "feeIdr": 500,
  "totalDebitIdr": 100500,
  "paymentMethodId": "cash-wallet"
} as const satisfies OrderSnapshot

export const dashboardHoldings = [
  {
    "ticker": "BBCA",
    "name": "Bank Central Asia",
    "units": 0.35,
    "averagePriceIdr": 8620,
    "marketValueIdr": 3850000,
    "gainPercent": 4.12,
    "unitsLabel": "Tokens: 35/100"
  },
  {
    "ticker": "BBRI",
    "name": "Bank Rakyat Indonesia",
    "units": 0.1,
    "averagePriceIdr": 4050,
    "marketValueIdr": 375000,
    "gainPercent": 1.8,
    "unitsLabel": "Tokens: 10/100"
  },
  {
    "ticker": "GOTO",
    "name": "GoTo Gojek Tokopedia",
    "units": 12.5,
    "averagePriceIdr": 52,
    "marketValueIdr": 625000,
    "gainPercent": -2.1,
    "unitsLabel": "Tokens: 12.50"
  }
] as const satisfies readonly HoldingData[]

export const bottomTabs = [
  {
    "id": "home",
    "label": "Home",
    "icon": "grid_view"
  },
  {
    "id": "market",
    "label": "Market",
    "icon": "trending_up"
  },
  {
    "id": "portfolio",
    "label": "Portfolio",
    "icon": "pie_chart"
  },
  {
    "id": "activity",
    "label": "Activity",
    "icon": "swap_horiz"
  },
  {
    "id": "profile",
    "label": "Profile",
    "icon": "person"
  }
] as const satisfies readonly TabData[]
