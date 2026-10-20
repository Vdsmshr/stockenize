import type { PurchaseSuccessData } from '../types'
import { purchaseOrder } from './shared'

export const purchaseSuccessData = {
  "reference": {
    "screen": "purchase_success",
    "html": "design/purchase_success/code.html",
    "screenshot": "design/purchase_success/screen.png",
    "notes": [
      "Reference shows 0.0114 BBCA for Rp 100.000 at Rp 8.750/token; this is not the arithmetic quotient. Preserved as a presentation snapshot, not an executable quote.",
      "The full transaction hash is a deterministic mock expansion of the displayed truncated hash; it is not a live transaction."
    ]
  },
  "heading": "Purchase Successful!",
  "description": "Your BBCA fractional equity token has been minted and secured in your vault.",
  "blockNumber": 481294,
  "order": purchaseOrder,
  "issuer": "Bank Central Asia",
  "assetLabel": "IDX: BBCA · Tokenized Equity",
  "paymentSourceLabel": "Stockenize Cash Wallet",
  "settlementStatus": "completed",
  "custodyLabel": "KSEI Vault 1:1 Backed",
  "transactionHash": {
    "display": "0x7a918f4a8b29...32fd901c",
    "mockFullValue": "0x7a918f4a8b290000000000000000000000000000000000000000000032fd901c"
  },
  "actions": [
    {
      "id": "portfolio",
      "label": "View Portfolio",
      "icon": "arrow_forward",
      "target": "portfolio"
    },
    {
      "id": "market",
      "label": "Back to Market",
      "icon": "storefront",
      "target": "market_explore"
    }
  ]
} as const satisfies PurchaseSuccessData
