import { expect, test } from '@playwright/test'

test('welcome, sign-in, and registration fit the supported widths', async ({ page }, info) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  for (const [route, title, heading] of [
    ['/welcome', 'Welcome', 'Discover Indonesian stocks'],
    ['/login', 'Sign in', 'Welcome back'],
    ['/login?mode=register', 'Create account', 'Start investing with your funds'],
    ['/forgot-password', 'Reset password', 'Reset password'],
  ]) {
    await page.goto(route)
    await expect(page).toHaveTitle(`${title} · Stockenize`)
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible()
    await expect(page.locator('main img').first()).toHaveJSProperty('complete', true)
    expect(await page.locator('main img').first().evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)
    for (const width of [320, 375, 390, 430, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: width >= 768 ? 900 : 740 })
      expect(await page.locator('main').evaluate(element => element.scrollWidth)).toBeLessThanOrEqual(Math.min(width, 512))
      if (width === 390 || width === 1440) await page.screenshot({ path: info.outputPath(`${title}-${width}.png`), animations: 'disabled' })
    }
  }
  expect(errors).toEqual([])
})

test('the recovery page preserves the entered email and can return to sign in', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Email', { exact: true }).fill('person@example.invalid')
  await page.getByRole('link', { name: 'Forgot password?' }).click()
  await expect(page).toHaveURL(/\/forgot-password$/)
  await expect(page.getByRole('heading', { name: 'Reset password' })).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Email' })).toHaveValue('person@example.invalid')
  await page.getByRole('link', { name: 'Return to sign in' }).click()
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByText('Loading Stockenize', { exact: true })).toHaveCount(0)
})

test('intro slides work by keyboard and persist after completion', async ({ page }, info) => {
  await page.clock.install()
  await page.goto('/')
  await expect(page.getByText('Loading Stockenize', { exact: true })).toBeAttached()
  await page.clock.fastForward(3000)
  const next = page.getByRole('button', { name: 'Next' })
  await next.focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('heading', { name: 'Invest in fractions' })).toBeVisible()
  await expect(page.locator('main img').last()).toHaveJSProperty('complete', true)
  await page.screenshot({ path: info.outputPath('fractions.png'), animations: 'disabled' })
  await page.getByRole('button', { name: 'Previous' }).click()
  await next.click()
  await next.click()
  await expect(page.getByRole('heading', { name: 'Secure and transparent records' })).toBeVisible()
  await expect(page.locator('main img').last()).toHaveJSProperty('complete', true)
  await page.screenshot({ path: info.outputPath('security.png'), animations: 'disabled' })
  await page.getByRole('button', { name: 'Get started' }).click()
  await expect(page).toHaveURL(/\/login\?mode=register$/)
  await page.goto('/')
  await page.clock.fastForward(3100)
  await expect(page).toHaveURL(/\/login$/)
})

test('direct private URLs redirect; an invalid recovery link explains how to recover', async ({ page }) => {
  for (const path of ['/portfolio', '/stocks/BBCA', '/processing/00000000-0000-4000-8000-000000000001']) {
    await page.goto(path)
    await expect(page).toHaveURL(/\/login$/)
  }
  await page.goto('/update-password')
  await expect(page.getByRole('alert')).toContainText('expired or is invalid')
})

test('production manifest and icons use the restored purple brand', async ({ page, request }) => {
  const response = await request.get('/manifest.webmanifest')
  expect(response.ok()).toBe(true)
  const manifest = await response.json()
  expect(manifest).toMatchObject({ name: 'Stockenize', theme_color: '#6D4AFF', display: 'standalone' })
  expect(manifest.icons).toHaveLength(3)
  for (const icon of manifest.icons) {
    const response = await request.get(icon.src)
    expect(response.headers()['content-type']).toContain('image/png')
  }
  await page.goto('/welcome')
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#6D4AFF')
  const unauthorized = await request.post('/api/allocation', { data: {} })
  expect(unauthorized.status()).toBe(401)
  expect(unauthorized.headers()['cache-control']).toBe('no-store')
})

test('a connected Auth project rejects invalid credentials and mismatched registration passwords', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium' || process.env.STOCKENIZE_HOSTED_PROBE !== 'true', 'Run one intentional invalid login against a configured test project.')
  await page.goto('/login?mode=register')
  await page.getByLabel('Email', { exact: true }).fill('stockenize-qa@example.invalid')
  await page.getByLabel('Password', { exact: true }).fill('fictional-password')
  await page.getByLabel('Confirm password', { exact: true }).fill('different-password')
  await page.getByRole('button', { name: 'Register account' }).click()
  await expect(page.getByRole('alert')).toContainText('The passwords must match.')
  await page.goto('/login')
  await page.getByLabel('Email', { exact: true }).fill('stockenize-qa@example.invalid')
  await page.getByLabel('Password', { exact: true }).fill('fictional-password')
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('Email or password is incorrect.')
})

test('Chromium reloads the cached shell while offline', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'This cache/precache assertion targets Chromium.')
  await page.goto('/welcome')
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByText('You are offline')).toBeVisible()
  await expect(page.getByRole('img', { name: 'Stockenize logo' })).toBeVisible()
})
