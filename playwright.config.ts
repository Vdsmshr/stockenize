import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'

if (existsSync('.env.qa.local')) process.loadEnvFile('.env.qa.local')

const launchOptions = (key: string) => {
  const executablePath = process.env[key]
  return executablePath ? { executablePath } : {}
}

export default defineConfig({
  testDir: './tests/browser',
  workers: 2,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    viewport: { width: 390, height: 844 },
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'Chromium', use: { browserName: 'chromium', launchOptions: launchOptions('PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH') } },
    { name: 'Firefox', use: { browserName: 'firefox', launchOptions: launchOptions('PLAYWRIGHT_FIREFOX_EXECUTABLE_PATH') } },
    { name: 'WebKit', use: { browserName: 'webkit', launchOptions: launchOptions('PLAYWRIGHT_WEBKIT_EXECUTABLE_PATH') } },
  ],
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173/welcome',
    reuseExistingServer: true,
  },
})
