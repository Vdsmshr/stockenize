# Stockenize

Vite + React + TypeScript scaffold with Tailwind CSS, React Router, and Framer Motion.

No screens or routes have been implemented. App currently renders nothing.

## Development

Run: npm run dev

## Validation

- npm run build
- npm run lint

## PWA and offline preview

`vite-plugin-pwa` generates `dist/manifest.webmanifest`, `dist/sw.js`, and the
service worker registration script during `npm run build`. The production app
registers the worker automatically and installs updates automatically.

Manifest colors are read from `src/index.css`: `primary-container` for the theme
and `surface` for the background. The app uses standalone display and portrait
orientation.

To preview offline behavior:

1. Run `npm run build`, then `npm run preview`.
2. Open the printed localhost URL while online and wait for the service worker
   to activate. Reload once so the page is controlled by the worker.
3. Switch the browser network to offline and reload. The app shell and bundled
   assets are precached; navigation falls back to the cached `index.html`.

Google Fonts stylesheets and font files are cached after they are fetched.
Uncached fonts use the configured fallback font while offline. Service workers
require HTTPS when deployed (localhost is supported for preview). The development
server does not register the production service worker.

Replace these placeholder PNGs with your real logo, keeping the filenames and
dimensions:

- `public/pwa-192x192.png` - standard 192 x 192 icon, also linked as the Apple touch icon.
- `public/pwa-512x512.png` - standard 512 x 512 icon.
- `public/pwa-maskable-512x512.png` - maskable 512 x 512 icon. Use an opaque,
  full-bleed background and keep essential artwork within the central circle
  whose diameter is 80% of the image width.

Rebuild after replacing icons so the manifest and precache revisions update.
