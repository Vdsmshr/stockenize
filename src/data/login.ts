import type { LoginData } from '../types'

export const loginData = {
  "reference": {
    "screen": "login",
    "html": "design/login/code.html",
    "screenshot": "design/login/screen.png",
    "notes": [
      "The reference mixes Gregorio’s email with John’s vault name. Password bullets are a masked visual placeholder, not a stored credential."
    ]
  },
  "heading": "Welcome back",
  "description": "Continue your investment journey.",
  "securityBadge": "Secured by OJK Sandbox & Polygon RWA",
  "email": {
    "label": "Email address",
    "initialValue": "gregorio.hansel@email.com",
    "placeholder": "john.doe@gmail.com",
    "statusLabel": "Encrypted"
  },
  "password": {
    "label": "Password",
    "placeholder": "Enter your security phrase",
    "maskedPreview": "••••••••••••"
  },
  "vault": {
    "name": "John’s RWA Vault",
    "ledgerId": "ID-JKT-098",
    "apyPercent": 9.4
  },
  "biometric": {
    "label": "Quick Login with Face ID / Biometrics",
    "successTitle": "Biometric Authenticated",
    "successDescription": "Signing smart contract session..."
  },
  "actions": [
    {
      "id": "login",
      "label": "Log In",
      "icon": "arrow_forward",
      "target": "home_dashboard"
    },
    {
      "id": "forgot-password",
      "label": "Forgot password?"
    },
    {
      "id": "google",
      "label": "Continue with Google"
    },
    {
      "id": "signup",
      "label": "Sign up",
      "target": "investor_profile_onboarding"
    }
  ]
} as const satisfies LoginData
