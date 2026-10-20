import type { HomeDashboardData } from '../types'
import { investor, dashboardHoldings, bbcaEquity, bbriEquity, tlkmEquity, bottomTabs } from './shared'

export const homeDashboardData = {
  "reference": {
    "screen": "home_dashboard",
    "html": "design/home_dashboard/code.html",
    "screenshot": "design/home_dashboard/screen.png",
    "notes": [
      "Reference holding quantities, market valuations, cost bases, and gains do not reconcile. Preserve the separate displayed snapshot values; do not derive trade/accounting rules from them.",
      "Greeting uses John although the login and onboarding HTML identify Gregorio. Chart points are deterministic mock samples matching the visible trend; the source only contains SVG paths."
    ]
  },
  "investor": investor,
  "greeting": "Good morning, John",
  "networkLabel": "Mainnet RWA",
  "portfolio": {
    "totalValueIdr": 4850000,
    "gainIdr": 125000,
    "gainPercent": 2.65,
    "compositionLabel": "Tokens + Staking",
    "rangeLabel": "30D Trend",
    "chart": [
      {
        "label": "1",
        "value": 4725000
      },
      {
        "label": "2",
        "value": 4720000
      },
      {
        "label": "3",
        "value": 4742000
      },
      {
        "label": "4",
        "value": 4775000
      },
      {
        "label": "5",
        "value": 4790000
      },
      {
        "label": "6",
        "value": 4794000
      },
      {
        "label": "7",
        "value": 4810000
      },
      {
        "label": "8",
        "value": 4822000
      },
      {
        "label": "9",
        "value": 4835000
      },
      {
        "label": "10",
        "value": 4850000
      }
    ]
  },
  "quickActions": [
    {
      "id": "deposit",
      "label": "Deposit",
      "icon": "add",
      "target": "add_funds"
    },
    {
      "id": "withdraw",
      "label": "Withdraw",
      "icon": "call_made"
    },
    {
      "id": "analytics",
      "label": "Analytics",
      "icon": "query_stats"
    },
    {
      "id": "history",
      "label": "History",
      "icon": "history"
    }
  ],
  "dividend": {
    "title": "Q1 Dividend Auto-Credited",
    "amountIdr": 42500,
    "ticker": "BBCA",
    "status": "claimed",
    "description": "+Rp 42,500 from BBCA Token Pool"
  },
  "holdings": dashboardHoldings,
  "marketStatus": "IDX Trading Open",
  "marketPulse": [
    bbcaEquity,
    bbriEquity,
    tlkmEquity
  ],
  "education": {
    "title": "RWA Tokenomics 101",
    "heading": "How your tokens pay legal dividends",
    "description": "Your fractional assets are legally backed 1:1 by custodian shares registered under OJK and KSEI regulatory frameworks.",
    "contractDisplay": "0x71C...4f9A",
    "action": {
      "id": "whitepaper",
      "label": "Read Whitepaper",
      "icon": "launch"
    }
  },
  "tabs": bottomTabs,
  "activeTab": "home"
} as const satisfies HomeDashboardData
