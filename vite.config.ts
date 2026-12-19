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
export default defineConfig(({ mode }) => ({
  build: {
    rolldownOptions: {
      output: { codeSplitting: { groups: [{ name: 'supabase', test: /node_modules[\\/]@supabase[\\/]/ }] } },
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    allocationMiddleware({ ...process.env, ...loadEnv(mode, process.cwd(), '') }),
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
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\//,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'google-font-stylesheets',
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\//,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-font-files',
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
        ],
      },
    }),
  ],
}))
