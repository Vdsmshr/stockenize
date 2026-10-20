import type { TransactionFailedData } from '../types'
import { purchaseOrder } from './shared'

export const transactionFailedData = {
  "reference": {
    "screen": "transaction_failed",
    "html": "design/transaction_failed/code.html",
    "screenshot": "design/transaction_failed/screen.png",
    "notes": [
      "Failure is an alternative scenario with no deduction; it is not a continuation of the debited processing snapshot.",
      "Failure uses a 0.50% slippage guard while review displays 0.1%; the designs are separate snapshots."
    ]
  },
  "badge": "Checkout Safeguard",
  "heading": "Transaction Incomplete",
  "description": "We couldn’t finalize your BBCA equity allocation.",
  "order": purchaseOrder,
  "reason": "slippage-guard",
  "safety": {
    "title": "Your funds are completely safe",
    "description": "Zero funds were deducted. Rp 100.500 remains intact in your Stockenize Cash Vault.",
    "deductedIdr": 0,
    "protectedAmountIdr": 100500,
    "availableBalanceIdr": 1500000
  },
  "slippage": {
    "limitPercent": 0.5,
    "targetPriceIdr": 8750,
    "livePriceIdr": 8825,
    "changeIdr": 75,
    "changePercent": 0.86,
    "explanation": "The live IDX order book shifted beyond your chosen execution protection barrier (0.50% limit). We prevented the trade to protect you from paying extra."
  },
  "orderReference": "ORD-BBCA-9812-FL",
  "exchangeTimestampIso": "2026-09-15T10:42:18+07:00",
  "exchangeTimestampDisplay": "15 Sep 2026, 10:42:18 WIB",
  "executionVenue": "PT Bursa Efek Indonesia (IDX)",
  "guidance": "Tap Update & Re-execute to refresh current order depth quotes, or review your watchlist without fee penalty.",
  "actions": [
    {
      "id": "retry",
      "label": "Update & Re-execute (Rp 8.825)",
      "icon": "refresh",
      "target": "review_purchase"
    },
    {
      "id": "market",
      "label": "Explore Other Equities",
      "icon": "storefront",
      "target": "market_explore"
    },
    {
      "id": "audit-log",
      "label": "View Full Settlement Audit Log",
      "icon": "arrow_outward"
    }
  ]
} as const satisfies TransactionFailedData
