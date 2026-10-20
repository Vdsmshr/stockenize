import type { ProcessingPurchaseData } from '../types'
import { purchaseOrder } from './shared'

export const processingPurchaseData = {
  "reference": {
    "screen": "processing_purchase",
    "html": "design/processing_purchase/code.html",
    "screenshot": "design/processing_purchase/screen.png",
    "notes": [
      "Reference shows 0.0114 BBCA for Rp 100.000 at Rp 8.750/token; this is not the arithmetic quotient. Preserved as a presentation snapshot, not an executable quote.",
      "The original script randomizes the partial hash. This fixture freezes the initial HTML hash for deterministic rendering."
    ]
  },
  "brandLabel": "STOKENIZE LEDGER",
  "heading": "Processing Your Purchase",
  "description": "We are securing your BBCA fractional token allocation on the Stokenize smart custody layer.",
  "order": purchaseOrder,
  "steps": [
    {
      "id": "validation",
      "label": "Validating order",
      "description": "KYC limit & liquidity verified",
      "status": "complete"
    },
    {
      "id": "payment",
      "label": "Processing payment",
      "description": "Rp 100.500 debited from IDR balance",
      "status": "complete"
    },
    {
      "id": "allocation",
      "label": "Allocating tokenized shares",
      "description": "Minting 0.0114 BBCA tokens...",
      "status": "processing",
      "transactionHashDisplay": "0x7F4c...98B2"
    },
    {
      "id": "portfolio",
      "label": "Updating portfolio",
      "description": "Synchronizing vault ledger index",
      "status": "pending"
    }
  ],
  "warning": "Please do not close the app or navigate away. Your transaction is being recorded on the verified custody vault.",
  "statusLabel": "Syncing with IDX Custody"
} as const satisfies ProcessingPurchaseData
