import type { SplashWelcomeData } from '../types'
import { designAssets } from './assets'

export const splashWelcomeData = {
  "reference": {
    "screen": "splash_welcome",
    "html": "design/splash_welcome/code.html",
    "screenshot": "design/splash_welcome/screen.png",
    "notes": []
  },
  "brandName": "STOKENIZE",
  "prototypeBadge": "Simulated Prototype MVP",
  "hero": designAssets.equityOwnershipHero,
  "trustBadges": [
    "Fractional IDX Equities",
    "Transparent Ledger"
  ],
  "headline": "Own a piece of what matters.",
  "description": "Fractional access to Indonesian equities, powered by transparent digital ownership.",
  "minimumInvestmentIdr": 10000,
  "benefits": [
    {
      "icon": "token",
      "title": "Rp 10.000",
      "description": "Min. Entry"
    },
    {
      "icon": "pie_chart",
      "title": "Fractional",
      "description": "IDX Units"
    },
    {
      "icon": "lock",
      "title": "On-Chain",
      "description": "Auditable"
    }
  ],
  "actions": [
    {
      "id": "get-started",
      "label": "Get Started",
      "icon": "arrow_forward",
      "target": "investor_profile_onboarding"
    },
    {
      "id": "log-in",
      "label": "Log in",
      "target": "login"
    }
  ],
  "disclaimer": "Demonstration prototype for educational & product simulation purposes."
} as const satisfies SplashWelcomeData
