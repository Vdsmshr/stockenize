import type { InvestorProfileOnboardingData } from '../types'

export const investorProfileOnboardingData = {
  "reference": {
    "screen": "investor_profile_onboarding",
    "html": "design/investor_profile_onboarding/code.html",
    "screenshot": "design/investor_profile_onboarding/screen.png",
    "notes": [
      "Screenshot name is John Doe; HTML input value is Gregorio Hansel. Both are preserved explicitly."
    ]
  },
  "step": 2,
  "totalSteps": 2,
  "title": "Profil Investor",
  "heading": "Ceritakan tentang dirimu",
  "description": "Ini membantu kami menyesuaikan instrumen investasi tokenized yang cocok untukmu.",
  "nameField": {
    "label": "Nama Lengkap Sesuai KTP",
    "initialValue": "Gregorio Hansel",
    "placeholder": "John Doe",
    "screenshotValue": "John Doe"
  },
  "nationality": {
    "code": "ID",
    "label": "Indonesia",
    "badge": "WNI"
  },
  "investorTypes": [
    {
      "id": "individual",
      "label": "Individu",
      "description": "Ritel mandiri",
      "icon": "person"
    },
    {
      "id": "corporate",
      "label": "Korporasi",
      "description": "Institusi / PT",
      "icon": "domain"
    }
  ],
  "selectedInvestorType": "individual",
  "riskProfiles": [
    {
      "id": "conservative",
      "label": "Konservatif",
      "badge": "Rendah",
      "description": "Volatilitas mini, fokus dividen stabil dari underlying aset riil.",
      "icon": "shield"
    },
    {
      "id": "moderate",
      "label": "Moderat",
      "badge": "Rekomendasi",
      "description": "Kombinasi imbal hasil seimbang & pertumbuhan ekuitas tokenized.",
      "icon": "balance"
    },
    {
      "id": "aggressive",
      "label": "Agresif",
      "badge": "Tinggi",
      "description": "Apresiasi modal maksimal dengan eksposur proyek high-growth.",
      "icon": "trending_up"
    }
  ],
  "selectedRiskProfile": "moderate",
  "readyState": {
    "title": "Profil Siap",
    "badge": "KYC Ready",
    "description": "Profil investor Anda telah terkonfigurasi untuk tokenisasi aset.",
    "verificationLabel": "Verified Investor • KYC Simulated (0x71C...4f9A)"
  },
  "continueAction": {
    "id": "continue",
    "label": "Lanjutkan",
    "icon": "arrow_forward",
    "target": "home_dashboard"
  },
  "privacyCopy": "Data Anda dilindungi enkripsi terdesentralisasi & kepatuhan regulasi OJK / Bappebti."
} as const satisfies InvestorProfileOnboardingData
