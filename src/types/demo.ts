export type HomePanelId = 'deposit' | 'withdraw' | 'analytics' | 'history' | 'notifications' | 'market' | 'portfolio' | 'profile' | 'education'
export type LoginPanelId = 'forgot' | 'google' | 'biometric' | 'signup'

export interface DemoContentData {
  brandName: string
  home: {
    portfolioLabel: string
    holdingsTitle: string
    seeAll: string
    marketTitle: string
    exploreMarket: string
    prototypeLabel: string
    monograms: Readonly<Record<string, string>>
    marketDescriptions: Readonly<Record<string, string>>
    panels: Readonly<Record<HomePanelId, { title: string; description: string }>>
  }
  login: {
    divider: string
    accountPrompt: string
    backHome: string
    demoContinue: string
    emailError: string
    passwordError: string
    resetConfirmation: string
    panels: Readonly<Record<LoginPanelId, { title: string; description: string }>>
  }
}
