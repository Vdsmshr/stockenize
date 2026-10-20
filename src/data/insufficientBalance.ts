import type { InsufficientBalanceData } from '../types'
import { purchaseOrder } from './shared'

export const insufficientBalanceData = {
  "reference": {
    "screen": "insufficient_balance",
    "html": "design/insufficient_balance/code.html",
    "screenshot": "design/insufficient_balance/screen.png",
    "notes": [
      "Reference shows 0.0114 BBCA for Rp 100.000 at Rp 8.750/token; this is not the arithmetic quotient. Preserved as a presentation snapshot, not an executable quote.",
      "This is a low-balance scenario (Rp 75.000), separate from the funded checkout scenario (Rp 1.500.000). Virtual account numbers are mock routing identifiers."
    ]
  },
  "heading": "Insufficient Balance",
  "description": "Your Stockenize Cash Wallet does not have enough funds to complete this fractional purchase.",
  "order": purchaseOrder,
  "issuer": "PT Bank Central Asia Tbk",
  "assetToken": "$BBCA-ID",
  "availableCashIdr": 75000,
  "shortfallIdr": 25500,
  "topUp": {
    "methodId": "bca-va",
    "label": "BCA Virtual Account",
    "virtualAccount": "8802 1928 3492 1049",
    "feeIdr": 0,
    "minimumDepositIdr": 25500
  },
  "reservation": {
    "title": "Smart Order Reserved",
    "secondsRemaining": 582,
    "autofill": true
  },
  "actions": [
    {
      "id": "add-funds",
      "label": "Add Funds & Complete",
      "icon": "arrow_forward",
      "target": "add_funds"
    },
    {
      "id": "adjust",
      "label": "Adjust Investment Amount",
      "target": "buy_fractional_token"
    },
    {
      "id": "cancel",
      "label": "Cancel Order & Return to Market",
      "target": "market_explore"
    }
  ]
} as const satisfies InsufficientBalanceData
