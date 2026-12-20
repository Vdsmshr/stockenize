import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { allocationMiddleware } from './server/vite-allocation.ts'

// Resolve manifest colors from the same source as the UI theme.
const theme = readFileSync(new URL('./src/index.css', import.meta.url), 'utf8')

function themeColor(name: string): string {
  const value = theme.match(new RegExp(`--color-${name}:\\s*(#[\\da-fA-F]{6});`))?.[1]
  if (!value) throw new Error(`Missing PWA theme color: ${name}`)
  return value
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env }
  if ((env.VERCEL || env.VERCEL_ENV) && ((env.VITE_TEST_CHAIN_ID && env.VITE_TEST_CHAIN_ID !== '11155111')
    || (env.CHAIN_ID && env.CHAIN_ID !== '11155111'))) throw new Error('Vercel builds require Ethereum Sepolia.')
  return {
    build: {
      rolldownOptions: {
        output: { codeSplitting: { groups: [{ name: 'supabase', test: /node_modules[\\/]@supabase[\\/]/ }, { name: 'motion', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/ }] } },
      },
    },
    plugins: [
      react(),
      tailwindcss(),
      allocationMiddleware(env),
      {
        name: 'stockenize-theme-color',
        transformIndexHtml: html => html.replace('__STOCKENIZE_THEME_COLOR__', themeColor('primary')),
      },
      VitePWA({
        registerType: 'prompt',
        injectRegister: false,
        manifest: {
          id: '/',
          name: 'Stockenize',
          short_name: 'Stockenize',
          display: 'standalone',
          orientation: 'portrait',
          start_url: '/',
          scope: '/',
          theme_color: themeColor('primary'),
          background_color: themeColor('surface'),
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          // Only app assets/fonts are cached. Auth and financial API calls always
          // use the network and must never enter a shared service-worker cache.
          skipWaiting: false,
          clientsClaim: true,
          globPatterns: ['**/*.{js,css,html,png,svg,ico,webp,woff,woff2}'],
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [/^\/api(?:\/|$)/],
          cleanupOutdatedCaches: true,
        },
      }),
    ],
  }
})
