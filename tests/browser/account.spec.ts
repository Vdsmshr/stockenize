import { expect, test } from '@playwright/test'

const userId = '10000000-0000-4000-8000-000000000001'
const walletAddress = '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC'
const equity = {
  id: '10000000-0000-4000-8000-000000000002',
  symbol: 'BBCA', display_name: 'Bank Central Asia', company_name: 'Bank Central Asia', sector: 'Banking',
  current_price: 8750, daily_change_percent: 1.2, minimum_purchase_amount: 10000, is_active: true,
}
const transaction = {
  id: '10000000-0000-4000-8000-000000000003',
  amount: 25000, status: 'completed', transaction_type: 'top_up',
  description: 'Bank transfer', created_at: '2026-10-28T10:00:00.000Z',
}

test('account layout, tutorial, profile, wallet and focus synchronization with fixture services', async ({ page }, info) => {
  test.skip(info.project.name !== 'Chromium', 'Chromium covers the fixture browser wallet and responsive screenshots.')
  test.setTimeout(60_000)
  let name = 'Gabriel Test'
  let tutorialComplete = false
  let onboardingComplete = false
  let profileWritesAvailable = true
  let balance = 150000
  const profile = () => ({ id: userId, full_name: name })
  const investor = () => ({ id: userId, user_id: userId, investor_type: 'individual', risk_tolerance: 'moderate',
    onboarding_completed: onboardingComplete, tutorial_completed_at: tutorialComplete ? new Date().toISOString() : null })
  let avatar = false

  await page.addInitScript(address => {
    let selected = false
    let chainId = '0x7a69'
    let account = address
    const listeners = new Map<string, Set<() => void>>()
    const emit = (name: string) => listeners.get(name)?.forEach(listener => listener())
    const ethereum = {
      async request({ method, params }: { method: string; params?: [{ chainId: string }] }) {
        if (method === 'eth_requestAccounts') { selected = true; return [account] }
        if (method === 'eth_accounts') return selected ? [account] : []
        if (method === 'eth_chainId') return chainId
        if (method === 'wallet_switchEthereumChain' && params?.[0]) { chainId = params[0].chainId; emit('chainChanged'); return null }
        throw new Error(`Unexpected wallet method ${method}`)
      },
      on(name: string, callback: () => void) {
        const group = listeners.get(name) ?? new Set()
        group.add(callback)
        listeners.set(name, group)
      },
      removeListener(name: string, callback: () => void) { listeners.get(name)?.delete(callback) },
    }
    Object.assign(window, {
      ethereum,
      changeFixtureWallet: (next: string) => { account = next; emit('accountsChanged') },
      changeFixtureChain: (next: string) => { chainId = next; emit('chainChanged') },
    })
  }, walletAddress)

  await page.route(/\/(auth|rest|storage)\/v1\//, async route => {
    const req = route.request()
    const path = new URL(req.url()).pathname.split('/').at(-1)
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*',
      'access-control-expose-headers': 'content-range', 'content-range': '0-0/1' }
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    const expiry = Math.floor(Date.now() / 1000) + 3600
    const user = { id: userId, email: 'test@example.invalid', aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {} }
    const payload = Buffer.from(JSON.stringify({ exp: expiry, sub: userId })).toString('base64url')
    const table: Record<string, unknown> = {
      token: { access_token: `eyJhbGciOiJIUzI1NiJ9.${payload}.fixture`, refresh_token: 'fixture-token', token_type: 'bearer', expires_in: 3600, expires_at: expiry, user },
      user,
      signup: user,
      recover: {},
      profiles: profile(),
      investor_profiles: investor(),
      v_wallet_balances: { available_balance: balance, reserved_balance: 0 },
      v_portfolio_holdings: [{ symbol: 'BBCA', quantity: 4, total_cost: 30000 }],
      v_equity_market_summary: [equity],
      payment_methods: [{ code: 'bca-va', name: 'Bank transfer' }],
      equity_price_history: [{ equity_id: equity.id, price: 8500 }, { equity_id: equity.id, price: 8750 }],
      app_settings: [{ key: 'trading_rules', value: { fee_bps: 50, minimum_amount: 10000, wallet_cap: 100000000 } }],
      transactions: [transaction],
      'profile-avatars': req.url().includes('/list/') ? (avatar ? [{ name: 'avatar' }] : []) : [],
    }
    if (path === 'investor_profiles' && req.method() === 'PATCH') {
      const changes = req.postDataJSON()
      if (changes.tutorial_completed_at) tutorialComplete = true
      if (changes.onboarding_completed) onboardingComplete = true
    }
    if (path === 'update_investor_profile') {
      return route.fulfill({ status: 404, headers, json: { code: 'PGRST202', message: 'Profile RPC missing' } })
    }
    if (path === 'profiles' && req.method() === 'PATCH') {
      if (!profileWritesAvailable) {
        return route.fulfill({ status: 503, headers, json: { code: 'PGRST002', message: 'Data API unavailable' } })
      }
      expect(new URL(req.url()).searchParams.get('id')).toBe(`eq.${userId}`)
      name = req.postDataJSON().full_name
    }
    if (req.url().includes('/storage/v1/object/sign/')) {
      return route.fulfill({ headers, json: { signedURL: '/object/sign/profile-avatars/avatar?token=fixture' } })
    }
    if (req.url().includes('/storage/v1/object/profile-avatars')) avatar = req.method() !== 'DELETE'
    if (path === 'avatar' && req.method() === 'GET') return route.fulfill({ headers, path: 'public/stockenize-mini.png', contentType: 'image/png' })
    return route.fulfill({ headers, json: path && path in table ? table[path] : {} })
  })

  await page.goto('/login?mode=register')
  await page.getByLabel('Email', { exact: true }).fill('test@example.invalid')
  await page.getByLabel('Password', { exact: true }).fill('fixture-password')
  await page.getByLabel('Confirm password', { exact: true }).fill('fixture-password')
  await page.getByRole('button', { name: 'Register account' }).click()
  await expect(page.getByText('Check your inbox for a verification email.')).toBeVisible()
  await page.getByRole('button', { name: 'Already have an account? Sign in' }).click()
  await page.getByLabel('Email', { exact: true }).fill('test@example.invalid')
  await page.getByRole('link', { name: 'Forgot password?' }).click()
  const reset = page.waitForRequest(request => request.url().includes('/auth/v1/recover') && request.method() === 'POST')
  await page.getByRole('button', { name: 'Send reset email' }).click()
  expect(new URL((await reset).url()).searchParams.get('redirect_to')).toContain('/update-password?recovery=1')
  await expect(page.getByText('Check your inbox')).toBeVisible()
  await page.getByRole('link', { name: 'Return to sign in' }).click()
  await page.getByLabel('Email', { exact: true }).fill('test@example.invalid')
  await page.getByLabel('Password', { exact: true }).fill('fixture-password')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()

  await expect(page.getByLabel('Display name')).toHaveValue('')
  await page.getByLabel('Display name').fill('Skipped Name')
  await page.getByRole('button', { name: 'Save profile & continue' }).click()
  await expect(page.getByRole('alert')).toContainText('Saving a name with your profile settings is unavailable.')
  await page.getByRole('button', { name: 'Continue with current profile' }).click()

  const tour = page.getByRole('dialog')
  await expect(tour).toBeVisible()
  await expect(tour.getByRole('heading')).toHaveText('Your profile')
  await tour.getByRole('button', { name: 'Next' }).click()
  await expect(tour.getByRole('heading')).toHaveText('Available cash')
  await page.screenshot({ path: info.outputPath('tutorial-390.png'), animations: 'disabled' })
  await tour.getByRole('button', { name: 'Skip' }).click()
  await expect(page.getByRole('heading', { name: 'Welcome back, Gabriel' })).toBeVisible()

  balance = 225000
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await expect(page.getByText(/225\.000/).first()).toBeVisible()
  await expect(page.getByRole('img', { name: 'Bank Central Asia logo' }).first()).toBeVisible()
  const navigation = page.getByRole('navigation', { name: 'Main navigation' })
  for (const screen of ['Home', 'Market', 'Portfolio', 'Activity', 'Profile']) {
    await navigation.getByRole('button', { name: screen }).click()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    if (screen === 'Profile') await expect(page.getByRole('heading', { name: 'Blockchain wallet' })).toBeVisible()
    for (const width of [320, 375, 390, 430, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 760 })
      expect(await page.locator('main').evaluate(main => main.scrollWidth)).toBeLessThanOrEqual(Math.min(width, 512))
      if (width === 390 || width === 1440) await page.screenshot({ path: info.outputPath(`${screen}-${width}.png`), animations: 'disabled' })
    }
  }
  await page.setViewportSize({ width: 390, height: 760 })
  await page.getByRole('button', { name: 'Connect wallet' }).click()
  const connectedNetwork = page.getByText(/^Connected · (Local Hardhat|Ethereum Sepolia)$/)
  await expect(connectedNetwork).toBeVisible()
  const targetNetwork = await connectedNetwork.textContent()
  const otherChain = targetNetwork?.includes('Local Hardhat') ? '0xaa36a7' : '0x7a69'
  await page.evaluate(chain => (window as unknown as { changeFixtureChain: (value: string) => void }).changeFixtureChain(chain), otherChain)
  await page.getByRole('button', { name: 'Switch network' }).click()
  await expect(connectedNetwork).toHaveText(targetNetwork ?? '')
  await page.evaluate(() => (window as unknown as { changeFixtureWallet: (value: string) => void }).changeFixtureWallet('0x0000000000000000000000000000000000000002'))
  await expect(page.getByText('0x000000…0002')).toBeVisible()
  await page.getByRole('button', { name: 'Disconnect wallet' }).click()
  await expect(page.getByRole('button', { name: 'Connect wallet' })).toBeVisible()

  await page.getByRole('button', { name: 'Edit Profile' }).click()
  await page.getByLabel('Display name').fill('Ayu Test')
  profileWritesAvailable = false
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByRole('alert')).toContainText('The database API is unavailable')
  await expect(page.getByText('Profile changes saved.')).toHaveCount(0)
  profileWritesAvailable = true
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByText('Profile changes saved.')).toBeVisible()
  await page.getByRole('button', { name: 'Profile photo', exact: true }).setInputFiles({
    name: 'invalid.png', mimeType: 'image/png', buffer: Buffer.from('This is not an image'),
  })
  await expect(page.getByRole('alert')).toContainText('file format')
  await page.getByRole('button', { name: 'Profile photo', exact: true }).setInputFiles('public/stockenize-mini.png')
  await expect(page.getByText('Profile photo updated.')).toBeVisible()
  await page.getByRole('button', { name: 'Profile photo', exact: true }).setInputFiles('public/stockenize-full.png')
  await expect(page.getByText('Profile photo updated.')).toBeVisible()
  await page.screenshot({ path: info.outputPath('Edit-Profile-390.png'), animations: 'disabled' })
  await page.getByRole('button', { name: 'Remove photo' }).click()
  await expect(page.getByText('Profile photo removed.')).toBeVisible()
  await expect(page.getByRole('img', { name: 'Profile photo' })).toContainText('AT')
  await page.getByRole('button', { name: 'Back to Profile' }).click()
  await page.getByRole('button', { name: 'Replay Tutorial' }).click()
  await expect(tour).toBeVisible()
  await tour.getByRole('button', { name: 'Skip' }).click()
  await expect(page.getByRole('heading', { name: 'Welcome back, Ayu' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Welcome back, Ayu' })).toBeVisible()
  await expect(tour).toHaveCount(0)
})
