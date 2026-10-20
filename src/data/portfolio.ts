import type { PortfolioData } from '../types'

export const portfolioData = {
  "reference": {
    "screen": "portfolio",
    "html": "design/portfolio/code.html",
    "screenshot": "design/portfolio/screen.png",
    "notes": [
      "Reference holding quantities, market valuations, cost bases, and gains do not reconcile. Preserve the separate displayed snapshot values; do not derive trade/accounting rules from them.",
      "The allocation percentages are rounded independently in the design. Portfolio change and total gain are separately displayed reference metrics."
    ]
  },
  "title": "Portfolio",
  "tierLabel": "Tier Retail",
  "settlementNotice": {
    "title": "Deposit & Buy Settled!",
    "description": "+0.0114 BBCA allocated to cold custody",
    "addedUnits": 0.0114,
    "dismissible": true
  },
  "overview": {
    "valueIdr": 4950000,
    "changeIdr": 125000,
    "changePercent": 2.59,
    "rangeLabel": "All Time",
    "investedIdr": 4700000,
    "totalGainIdr": 250000,
    "totalGainPercent": 5.3,
    "cashBalanceIdr": 1399500,
    "chart": [
      {
        "label": "1",
        "value": 4825000
      },
      {
        "label": "2",
        "value": 4826000
      },
      {
        "label": "3",
        "value": 4830000
      },
      {
        "label": "4",
        "value": 4850000
      },
      {
        "label": "5",
        "value": 4870000
      },
      {
        "label": "6",
        "value": 4880000
      },
      {
        "label": "7",
        "value": 4890000
      },
      {
        "label": "8",
        "value": 4895000
      },
      {
        "label": "9",
        "value": 4915000
      },
      {
        "label": "10",
        "value": 4927000
      },
      {
        "label": "11",
        "value": 4950000
      }
    ],
    "auditBadge": "OJK Audited"
  },
  "allocation": [
    {
      "label": "BBCA",
      "percent": 79.8
    },
    {
      "label": "BBRI",
      "percent": 7.6
    },
    {
      "label": "GOTO",
      "percent": 12.6
    }
  ],
  "holdings": [
    {
      "ticker": "BBCA",
      "name": "Bank Central Asia Tbk.",
      "units": 0.3614,
      "averagePriceIdr": 8620,
      "marketValueIdr": 3950000,
      "gainPercent": 3.2,
      "unrealizedGainIdr": 122500,
      "unitsLabel": "BBCA",
      "newestBuyUnits": 0.0114,
      "contractDisplay": "0x71c...4f9a"
    },
    {
      "ticker": "BBRI",
      "name": "Bank Rakyat Indonesia",
      "units": 0.1,
      "averagePriceIdr": 3700,
      "marketValueIdr": 375000,
      "gainPercent": 1.8,
      "unrealizedGainIdr": 6750,
      "unitsLabel": "Token"
    },
    {
      "ticker": "GOTO",
      "name": "GoTo Gojek Tokopedia",
      "units": 12.5,
      "averagePriceIdr": 51,
      "marketValueIdr": 625000,
      "gainPercent": -2.1,
      "unrealizedGainIdr": -13400,
      "unitsLabel": "Token"
    }
  ],
  "sortLabel": "Sort by Yield",
  "syncLabel": "Live Synced",
  "custody": {
    "title": "Custodian Verification Guarantee",
    "description": "All holdings backed 1:1 by custodian shares registered under OJK and KSEI regulatory frameworks. Fractionalized tokens mirror direct ownership rights and quarterly dividend distribution.",
    "blockNumber": 19482109,
    "action": {
      "id": "explorer",
      "label": "View On-Chain Explorer",
      "icon": "open_in_new"
    }
  },
  "tabs": [
    {
      "id": "home",
      "label": "Home",
      "icon": "dashboard"
    },
    {
      "id": "market",
      "label": "Market",
      "icon": "storefront"
    },
    {
      "id": "portfolio",
      "label": "Portfolio",
      "icon": "pie_chart"
    },
    {
      "id": "activity",
      "label": "Activity",
      "icon": "receipt_long"
    },
    {
      "id": "profile",
      "label": "Profile",
      "icon": "person"
    }
  ],
  "activeTab": "portfolio"
} as const satisfies PortfolioData
