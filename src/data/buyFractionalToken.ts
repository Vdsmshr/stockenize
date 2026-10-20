import type { BuyFractionalTokenData } from '../types'
import { bbcaEquity, purchaseOrder, cashWalletPayment, bcaVirtualAccountPayment } from './shared'

export const buyFractionalTokenData = {
  "reference": {
    "screen": "buy_fractional_token",
    "html": "design/buy_fractional_token/code.html",
    "screenshot": "design/buy_fractional_token/screen.png",
    "notes": [
      "Reference shows 0.0114 BBCA for Rp 100.000 at Rp 8.750/token; this is not the arithmetic quotient. Preserved as a presentation snapshot, not an executable quote."
    ]
  },
  "title": "Order Flow",
  "equity": bbcaEquity,
  "explanation": {
    "title": "Fractional Lot Freedom",
    "description": "Fractional ownership lets you invest any amount starting from Rp 10.000 without needing to buy a full traditional 100-share lot."
  },
  "amountPrompt": "How much do you want to invest?",
  "minimumInvestmentIdr": 10000,
  "presetAmountsIdr": [
    50000,
    100000,
    250000,
    500000
  ],
  "availableBalanceIdr": 1500000,
  "order": purchaseOrder,
  "allocationFormulaDisplay": "Rp 100.000 ÷ Rp 8.750/token = 0.011428 BBCA",
  "paymentMethods": [
    cashWalletPayment,
    bcaVirtualAccountPayment
  ],
  "selectedPaymentMethod": "cash-wallet",
  "reviewAction": {
    "id": "review",
    "label": "Review Purchase",
    "icon": "arrow_forward",
    "target": "review_purchase"
  },
  "disclaimer": "Simulated prototype order • Recorded on Stokenize sandbox ledger"
} as const satisfies BuyFractionalTokenData
