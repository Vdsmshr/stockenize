import type { BrandLogoData, ImageData } from '../types'

export const screenBrandImages = {
  login: { src: '/stockenize-full.png', alt: 'Stockenize logo' },
  home: { src: '/stockenize-mini.png', alt: 'Stockenize emblem' },
} as const satisfies Record<'login' | 'home', ImageData>

export const brandLogo = {
  "name": "Stokenize",
  "image": {
    "src": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIiBmaWxsPSJub25lIj4KICA8cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgcng9IjI0IiBmaWxsPSIjNkQ0QUZGIi8+CiAgPHBhdGggZD0iTTI4IDMyQzI4IDI5Ljc5MDkgMjkuNzkwOSAyOCAzMiAyOEg0OEM1Ni44MzY2IDI4IDY0IDM1LjE2MzQgNjQgNDRDNjQgNTAuODE0NCA1OS43NDg2IDU2LjYzNCA1My43NjA3IDU4LjkxODlMNjguNSA3Mkg1My41TDQxIDYwSDM2VjcySDI4VjMyWk0zNiAzNlY1Mkg0OEM1Mi40MTgzIDUyIDU2IDQ4LjQxODMgNTYgNDRDNTYgMzkuNTgxNyA1Mi40MTgzIDM2IDQ4IDM2SDM2WiIgZmlsbD0id2hpdGUiLz4KICA8Y2lyY2xlIGN4PSI2OCIgY3k9IjMyIiByPSI2IiBmaWxsPSIjQzRCNUZEIi8+CiAgPHBhdGggZD0iTTcyIDY0TDc2IDY4TDg0IDYwIiBzdHJva2U9IiNDNEI1RkQiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+Cjwvc3ZnPg==",
    "alt": "Stokenize violet emblem with a white monogram and lavender verification accents"
  },
  "sourceFolder": "design/stokenize_brand_logo",
  "referenceEncoding": "base64-svg",
  "notes": "The HTML and screenshot show raw base64 text. This data URI decodes that supplied SVG for future rendering; it does not replace the PWA icons."
} as const satisfies BrandLogoData
