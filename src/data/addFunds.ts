import type { AddFundsData } from '../types'
import { topUpPaymentMethods } from './shared'

export const addFundsData = {
  "reference": {
    "screen": "add_funds",
    "html": "design/add_funds/code.html",
    "screenshot": "design/add_funds/screen.png",
    "notes": [
      "This screen is a separate low-balance top-up snapshot, not the funded checkout balance. Vault ID and routing account are different identifiers."
    ]
  },
  "title": "Add Funds",
  "wallet": {
    "balanceIdr": 75000,
    "currency": "IDR",
    "vaultId": "VA-8829-0192-33",
    "statusLabel": "ACTIVE VA"
  },
  "amountPrompt": "How much to add?",
  "minimumDepositIdr": 10000,
  "presetAmountsIdr": [
    50000,
    100000,
    250000,
    500000
  ],
  "amountIdr": 100000,
  "paymentMethods": topUpPaymentMethods,
  "selectedPaymentMethod": "bca-va",
  "summary": {
    "transferIdr": 100000,
    "feeIdr": 0,
    "totalIdr": 100000,
    "feeBadge": "FREE PROMO"
  },
  "settlementCopy": "Funds will be credited to your Stockenize Cash Wallet instantly after payment confirmation under Bank Indonesia Fast Settlement framework.",
  "securityLabels": [
    "256-Bit Encrypted",
    "BI Regulated Escrow"
  ],
  "continueAction": {
    "id": "continue-payment",
    "label": "Continue to Payment",
    "icon": "arrow_forward"
  }
} as const satisfies AddFundsData
