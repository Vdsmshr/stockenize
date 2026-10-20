import type { StockDetailBbcaData } from '../types'
import { bbcaEquity } from './shared'

export const stockDetailBbcaData = {
  "reference": {
    "screen": "stock_detail_bbca",
    "html": "design/stock_detail_bbca/code.html",
    "screenshot": "design/stock_detail_bbca/screen.png",
    "notes": [
      "Reference holding quantities, market valuations, cost bases, and gains do not reconcile. Preserve the separate displayed snapshot values; do not derive trade/accounting rules from them.",
      "Contract copy value is taken from the HTML; it is a mock identifier, not a validated chain address.",
      "The chart defaults to 1M; all range series are mock samples because the export has one static SVG path."
    ]
  },
  "title": "Asset Details",
  "equity": bbcaEquity,
  "dailyChangeIdr": 105,
  "volume24hIdr": 34200000,
  "sessionLabel": "Sesi 2 Ditutup",
  "ranges": [
    "1D",
    "1W",
    "1M",
    "6M",
    "1Y"
  ],
  "selectedRange": "1M",
  "charts": {
    "1D": [
      {
        "label": "09:00",
        "value": 8645
      },
      {
        "label": "09:30",
        "value": 8655
      },
      {
        "label": "10:00",
        "value": 8660
      },
      {
        "label": "11:00",
        "value": 8640
      },
      {
        "label": "13:30",
        "value": 8680
      },
      {
        "label": "14:00",
        "value": 8710
      },
      {
        "label": "15:00",
        "value": 8720
      },
      {
        "label": "15:50",
        "value": 8750
      }
    ],
    "1W": [
      {
        "label": "Sen",
        "value": 8540
      },
      {
        "label": "Sel",
        "value": 8580
      },
      {
        "label": "Rab",
        "value": 8610
      },
      {
        "label": "Kam",
        "value": 8645
      },
      {
        "label": "Jum",
        "value": 8750
      }
    ],
    "1M": [
      {
        "label": "1",
        "value": 8270
      },
      {
        "label": "2",
        "value": 8310
      },
      {
        "label": "3",
        "value": 8370
      },
      {
        "label": "4",
        "value": 8400
      },
      {
        "label": "5",
        "value": 8380
      },
      {
        "label": "6",
        "value": 8370
      },
      {
        "label": "7",
        "value": 8490
      },
      {
        "label": "8",
        "value": 8560
      },
      {
        "label": "9",
        "value": 8590
      },
      {
        "label": "10",
        "value": 8750
      }
    ],
    "6M": [
      {
        "label": "1",
        "value": 7900
      },
      {
        "label": "2",
        "value": 8030
      },
      {
        "label": "3",
        "value": 8100
      },
      {
        "label": "4",
        "value": 8250
      },
      {
        "label": "5",
        "value": 8400
      },
      {
        "label": "6",
        "value": 8750
      }
    ],
    "1Y": [
      {
        "label": "1",
        "value": 7600
      },
      {
        "label": "2",
        "value": 7750
      },
      {
        "label": "3",
        "value": 7680
      },
      {
        "label": "4",
        "value": 7950
      },
      {
        "label": "5",
        "value": 8200
      },
      {
        "label": "6",
        "value": 8100
      },
      {
        "label": "7",
        "value": 8290
      },
      {
        "label": "8",
        "value": 8400
      },
      {
        "label": "9",
        "value": 8330
      },
      {
        "label": "10",
        "value": 8510
      },
      {
        "label": "11",
        "value": 8600
      },
      {
        "label": "12",
        "value": 8750
      }
    ]
  },
  "isFavorite": false,
  "position": {
    "ticker": "BBCA",
    "name": "Bank Central Asia",
    "units": 0.35,
    "averagePriceIdr": 8400,
    "marketValueIdr": 3850000,
    "gainPercent": 4.12,
    "unrealizedGainIdr": 122500,
    "unitsLabel": "Token"
  },
  "remainingAllocationTokens": 999999.65,
  "sharesPerToken": 1,
  "shareClass": "Saham Seri A BBCA",
  "custodian": "KSEI Vault",
  "ownership": [
    {
      "label": "Public Stokenize Pool",
      "percent": 86.7
    },
    {
      "label": "Institutional Holder A",
      "percent": 8.2
    },
    {
      "label": "Retail Reserve B",
      "percent": 5.1
    }
  ],
  "contract": {
    "display": "0x71C9...4f9ABBCA",
    "copyValue": "0x71C92810482BCA8934278F9A"
  },
  "fundamentals": {
    "index": "LQ45",
    "sector": "Keuangan & Perbankan",
    "marketCapIdr": 1078500000000000,
    "dividendYieldPercent": 3.12,
    "peRatio": 22.4,
    "description": "Bank Central Asia (BCA) adalah institusi perbankan swasta terbesar di Indonesia dengan keunggulan transaksi digital, dana murah (CASA) kokoh, dan rasio kredit macet (NPL) terendah di kelasnya. Aset underlying tersimpan dengan pengawasan kustodian resmi."
  },
  "disclosure": "Seluruh token fraksional memiliki hak dividen proporsional dan didukung bukti saham asli 1:1. Terdaftar dan diawasi di bawah kerangka sandbox aset digital OJK.",
  "actions": [
    {
      "id": "sell",
      "label": "Jual",
      "icon": "swap_horiz"
    },
    {
      "id": "buy",
      "label": "Beli Token Fraksional",
      "icon": "bolt",
      "target": "buy_fractional_token"
    },
    {
      "id": "ledger",
      "label": "Lihat Buku Besar Kepemilikan Publik",
      "icon": "arrow_forward"
    }
  ]
} as const satisfies StockDetailBbcaData
