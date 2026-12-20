import { expect, test } from '@playwright/test'
import type { Page, TestInfo } from '@playwright/test'

const first = { email: process.env.STOCKENIZE_E2E_EMAIL, password: process.env.STOCKENIZE_E2E_PASSWORD }
const second = { email: process.env.STOCKENIZE_E2E_OTHER_EMAIL, password: process.env.STOCKENIZE_E2E_OTHER_PASSWORD }
test.use({ trace: 'off' })

async function login(page: Page, account: typeof first, name: string, info: TestInfo, capture: boolean) {
  await page.goto('/login')
  await page.getByLabel('Email', { exact: true }).fill(account.email!)
  await page.getByLabel('Password', { exact: true }).fill(account.password!)
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByRole('heading', { name: /^(Make this account yours|Welcome back)/ })).toBeVisible()
  if (new URL(page.url()).pathname === '/onboarding') {
    if (capture) await page.screenshot({ path: info.outputPath('onboarding.png'), animations: 'disabled' })
    await page.getByLabel('Display name').fill(name)
    await page.getByRole('button', { name: 'Save profile & continue' }).click()
  }
  await expect(page.getByRole('heading', { name: /^Welcome back/ })).toBeVisible()
  const tour = page.getByRole('dialog')
  if (await tour.isVisible()) await tour.getByRole('button', { name: 'Skip' }).click()
}

test('two authorized demo accounts can complete a purchase and keep receipts isolated', async ({ page, browserName }, info) => {
  test.skip(browserName !== 'chromium' || process.env.STOCKENIZE_E2E_DEMO !== 'true'
    || !first.email || !second.email || !first.password || !second.password || first.email === second.email,
  'Provide two dedicated, confirmed, zero-start demo accounts and opt in to creating virtual transactions.')
  test.setTimeout(120000)
  async function capture(file: string) {
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 880 })
      await page.screenshot({ path: info.outputPath(`${file}-${width}.png`), animations: 'disabled' })
    }
    await page.setViewportSize({ width: 390, height: 880 })
  }
  await login(page, first, 'QA Investor One', info, true)
  await page.reload()
  await expect(page.getByRole('heading', { name: /^Welcome back/ })).toBeVisible()
  const tour = page.getByRole('dialog')
  if (await tour.isVisible()) await tour.getByRole('button', { name: 'Skip' }).click()
  await capture('home')
  await page.goto('/market')
  await page.getByRole('searchbox', { name: 'Search equities' }).fill('BBCA')
  await expect(page.getByRole('status')).toContainText('1 of')
  await capture('market')
  await page.getByRole('button', { name: /BBCA/ }).click()
  await expect(page.getByRole('heading', { name: 'Equity details' })).toBeVisible()
  await capture('equity')
  await page.getByRole('button', { name: 'Buy fractional token' }).click()
  await expect(page.getByRole('heading', { name: 'Server quote' })).toBeVisible()
  await capture('buy')
  await page.getByRole('button', { name: 'Review purchase' }).click()
  await expect(page.getByRole('heading', { name: 'Insufficient balance' })).toBeVisible()
  await capture('insufficient')
  await page.getByRole('button', { name: 'Add funds & return to purchase' }).click()
  await page.getByLabel('Top-up amount').fill('200000')
  await capture('funding')
  await page.getByRole('button', { name: 'Simulate payment', exact: true }).click()
  await page.getByRole('button', { name: 'Execute pending simulation' }).click()
  await expect(page.getByRole('heading', { name: 'Funds added' })).toBeVisible()
  await page.getByRole('button', { name: 'Return to purchase' }).click()
  await page.getByRole('checkbox', { name: 'I understand this is a simulated purchase.' }).check()
  await capture('review')
  await page.getByRole('checkbox', { name: 'Simulate a failed purchase (no debit)' }).check()
  await page.getByRole('button', { name: 'Confirm simulated purchase' }).click()
  await page.getByRole('button', { name: 'Execute pending simulation' }).click()
  await expect(page.getByRole('heading', { name: 'Transaction failed' })).toBeVisible()
  await capture('failed')
  await page.getByRole('button', { name: 'Start a new attempt' }).click()
  await page.getByRole('button', { name: 'Review purchase' }).click()
  await page.getByRole('checkbox', { name: 'I understand this is a simulated purchase.' }).check()
  await page.getByRole('button', { name: 'Confirm simulated purchase' }).click()
  await expect(page.getByRole('heading', { name: 'Pending transaction' })).toBeVisible()
  await capture('processing')
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Pending transaction' })).toBeVisible()
  await page.getByRole('button', { name: 'Execute pending simulation' }).click()
  await expect(page.getByRole('heading', { name: 'Purchase successful' })).toBeVisible()
  await capture('success')
  const id = new URL(page.url()).pathname.split('/').at(-1)
  const receipt = `/transactions/${id}`
  await page.getByRole('button', { name: 'View portfolio' }).click()
  await expect(page.getByRole('heading', { name: 'Holdings & allocation' })).toBeVisible()
  await expect(page.getByText('BBCA', { exact: true })).toBeVisible()
  await capture('portfolio')
  await page.goto('/activity')
  await page.getByLabel('Status').selectOption('completed')
  await page.getByRole('button', { name: /Simulated buy BBCA/ }).click()
  await expect(page.getByRole('heading', { name: 'Purchase successful' })).toBeVisible()
  expect(new URL(page.url()).pathname).toBe(receipt)
  await capture('receipt')
  await page.goto('/profile')
  await page.getByRole('button', { name: 'Log out' }).click()
  await expect(page).toHaveURL(/\/login$/)
  await login(page, second, 'QA Investor Two', info, false)
  await page.goto(receipt)
  await expect(page.getByRole('alert')).toContainText('This transaction is unavailable in your account.')
})
