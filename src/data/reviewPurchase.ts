import type { ReviewPurchaseData } from '../types'
import { bbcaEquity, purchaseOrder } from './shared'

export const reviewPurchaseData = {
  "reference": {
    "screen": "review_purchase",
    "html": "design/review_purchase/code.html",
    "screenshot": "design/review_purchase/screen.png",
    "notes": [
      "Reference shows 0.0114 BBCA for Rp 100.000 at Rp 8.750/token; this is not the arithmetic quotient. Preserved as a presentation snapshot, not an executable quote.",
      "HTML countdown starts at 58 seconds; screenshot captured 55 seconds. Countdown is represented as a static initial value."
    ]
  },
  "title": "Review Purchase",
  "step": 2,
  "totalSteps": 2,
  "equity": bbcaEquity,
  "order": purchaseOrder,
  "quoteLockSeconds": 60,
  "quoteSecondsRemaining": 58,
  "contractDisplay": "0x8c42...9f2b",
  "allocationPercentDisplay": 1.14,
  "availableBalanceIdr": 1500000,
  "paymentSourceLabel": "Stokenize Cash Wallet",
  "slippageTolerancePercent": 0.1,
  "slippageDisclosure": "The final token allocation may slightly change according to the latest market execution price under IDX sandbox regulations. Slippage tolerance is capped at 0.1%.",
  "terms": {
    "initiallyAccepted": true,
    "copy": "Simulated prototype order recorded on Stokenize sandbox ledger. By confirming, I authorize asset fractionalization under OJK sandbox testing provisions."
  },
  "securityLabels": [
    "OJK Sandbox Compliant",
    "256-bit Ledger Audit"
  ],
  "actions": [
    {
      "id": "confirm",
      "label": "Confirm Purchase",
      "icon": "lock_open",
      "target": "processing_purchase"
    },
    {
      "id": "edit",
      "label": "Edit Order",
      "target": "buy_fractional_token"
    }
  ]
} as const satisfies ReviewPurchaseData
