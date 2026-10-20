import type { DemoContentData } from '../types/demo'

export const demoContent = {
  brandName: 'Stokenize',
  home: {
    portfolioLabel: 'Total Portfolio Value',
    holdingsTitle: 'Your Holdings',
    seeAll: 'See All',
    marketTitle: 'Market Pulse',
    exploreMarket: 'Explore Full Market',
    prototypeLabel: 'Demo portfolio',
    monograms: { BBCA: 'BCA', BBRI: 'BRI', TLKM: 'TL', GOTO: 'GT' },
    marketDescriptions: { BBCA: 'Blue Chip Banking', BBRI: 'Microfinance Equity', TLKM: 'Telkom Indonesia', GOTO: 'Technology & Platform' },
    panels: {
      deposit: { title: 'Add funds', description: 'Preview a wallet top-up. This demo will not move any money.' },
      withdraw: { title: 'Withdraw funds', description: 'Preview a withdrawal from your cash wallet. No transfer will be made.' },
      analytics: { title: 'Portfolio analytics', description: 'A closer look at your demo holdings and 30-day performance.' },
      history: { title: 'Recent activity', description: 'Your latest activity from the sample portfolio.' },
      notifications: { title: 'Notifications', description: 'You’re all caught up on your portfolio updates.' },
      market: { title: 'Explore market', description: 'Browse the four tokenized equities in this demo.' },
      portfolio: { title: 'Your holdings', description: 'Your three assets, in one place.' },
      profile: { title: 'Investor profile', description: 'Your demo investor account. No live account is connected.' },
      education: { title: 'RWA Tokenomics 101', description: 'Explore the ownership model shown in this prototype.' },
    },
  },
  login: {
    divider: 'or continue with', accountPrompt: 'Don’t have an account?', backHome: 'Back to demo home', demoContinue: 'Continue to demo home',
    emailError: 'Enter a valid email address.', passwordError: 'Enter a password to preview sign-in.',
    resetConfirmation: 'Reset preview complete. No email was sent; authentication is simulated in this demo.',
    panels: {
      forgot: { title: 'Reset your password', description: 'Preview password recovery with your email address. No email will be sent.' },
      google: { title: 'Continue with Google', description: 'Google sign-in is simulated. Continue to explore the demo portfolio without connecting an account.' },
      biometric: { title: 'Quick login', description: 'Biometric sign-in is simulated. Your device’s Face ID or fingerprint sensor will not be accessed.' },
      signup: { title: 'Your investment journey starts here', description: 'Account creation is simulated for now. Explore a sample investor portfolio and discover fractional IDX equities.' },
    },
  },
} as const satisfies DemoContentData
