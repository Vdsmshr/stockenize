import type { MarketExploreData } from '../types'
import { bbcaEquity, bbriEquity, tlkmEquity, gotoEquity, bottomTabs } from './shared'

export const marketExploreData = {
  "reference": {
    "screen": "market_explore",
    "html": "design/market_explore/code.html",
    "screenshot": "design/market_explore/screen.png",
    "notes": [
      "The source labels 38 listings but supplies only four equity cards. No unseen listings are invented.",
      "Minimum token displays for BBCA, BBRI, and TLKM do not reconcile with their quoted prices; preserved from the reference.",
      "Sparklines are deterministic mock samples following the visible SVG trends."
    ]
  },
  "title": "Explore Market",
  "description": "Fractional IDX equities tokenized 1:1 on Stokenize ledger",
  "marketBadge": "IDX 1:1 Live",
  "search": {
    "initialQuery": "",
    "placeholder": "Search companies, tickers (e.g. BBCA, TLKM)..."
  },
  "filters": [
    {
      "id": "all",
      "label": "All"
    },
    {
      "id": "banking",
      "label": "Banking"
    },
    {
      "id": "technology",
      "label": "Technology"
    },
    {
      "id": "energy",
      "label": "Energy"
    },
    {
      "id": "consumer",
      "label": "Consumer"
    },
    {
      "id": "infrastructure",
      "label": "Infrastructure"
    }
  ],
  "selectedFilter": "all",
  "composite": {
    "name": "IHSG · IDX Composite",
    "ticker": "STK-COMP",
    "description": "Real-time composite token index",
    "value": 7342.1,
    "changePercent": 0.45
  },
  "totalListingsLabel": 38,
  "equities": [
    bbcaEquity,
    bbriEquity,
    tlkmEquity,
    gotoEquity
  ],
  "emptyState": {
    "title": "No matching tokenized assets",
    "description": "Try searching for alternative IDX company names or reset the industry filter.",
    "resetLabel": "Reset Search & Filters"
  },
  "custody": {
    "title": "Regulated Custody & 1:1 Proof-of-Reserve",
    "description": "All underlying shares securely held at KSEI registered custodians."
  },
  "tradeLabel": "Trade",
  "tabs": bottomTabs,
  "activeTab": "market"
} as const satisfies MarketExploreData
