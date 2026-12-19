import { expect, test } from '@playwright/test'

test('welcome, sign-in, and registration fit the supported widths', async ({ page }, info) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  for (const width of [320, 360, 375, 390, 412, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: width >= 768 ? 900 : 740 })
    for (const [route, title, heading] of [
      ['/welcome', 'Welcome', 'Own a piece of what matters.'],
      ['/login', 'Sign in', 'Welcome back'],
      ['/login?mode=register', 'Create account', 'Start investing with your funds'],
    ]) {
      await page.goto(route)
      await expect(page).toHaveTitle(`${title} · Stockenize`)
      await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible()
      expect(await page.locator('main').evaluate(element => element.scrollWidth)).toBeLessThanOrEqual(Math.min(width, 512))
      expect(await page.locator('main').evaluate(element => Math.ceil(element.getBoundingClientRect().width))).toBeLessThanOrEqual(Math.min(width, 512))
      await expect(page.locator('main img').first()).toHaveJSProperty('complete', true)
      expect(await page.locator('main img').first().evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)
      if (width === 390 || width === 1440) await page.screenshot({ path: info.outputPath(`${title}-${width}.png`), animations: 'disabled' })
    }
  }
  expect(errors).toEqual([])
})

test('the recovery dialog opens, contains focus, and restores it on Escape', async ({ page }, info) => {
  await page.goto('/login')
  const trigger = page.getByRole('button', { name: 'Forgot password?' })
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: 'Reset password' })
  await expect(dialog).toBeVisible()
  await dialog.getByRole('textbox', { name: 'Recovery email' }).fill('person@example.invalid')
  await page.screenshot({ path: info.outputPath('recovery-390.png'), animations: 'disabled' })
  for (let index = 0; index < 4; index++) {
    const inDialog = await page.evaluate(() => document.activeElement === document.body || Boolean(document.activeElement?.closest('dialog')))
    expect(inDialog).toBe(true)
    await page.keyboard.press('Tab')
  }
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(trigger).toBeFocused()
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
