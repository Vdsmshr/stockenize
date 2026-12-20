# Stockenize

A mobile-first investment simulation with real Supabase authentication and database-backed virtual wallets, purchases, portfolios and history. Optional local or Sepolia ERC-1155 allocations are an educational test feature. Real payments, trading, equity ownership and KYC are outside scope.

The React UI uses the supplied purple palette, wordmark and emblem. Implemented source includes all 14 reference experiences, email registration/login/verification handling, password recovery/update, onboarding, market search/filter/sort, purchases, demo top-ups, receipts and paginated transaction history. New accounts start with zero cash and empty holdings. No browser demo balances are imported or silently substituted when the server fails.

## Setup

Use Node22.18+ and npm:

```sh
npm ci
# Copy .env.example to .env.local and configure public client values.
npm run dev
npm test
npm run lint
npm run build
npm run preview
```

Install the database before expecting authenticated account screens to work. Choose **either** [supabase/setup.sql](supabase/setup.sql) in the Supabase SQL Editor **or** the ordered CLI migrations followed by [seed.sql](supabase/seed.sql). See [installation instructions](supabase/README.md). A public client key cannot deploy SQL. See the current hosted API and SQL connector results in [Final QA](docs/FINAL_QA_REPORT.md).

Seed sets simulated funding disabled. An administrator must explicitly opt in for a demo-only environment; real-money deployments must never expose arbitrary client crediting. Configure Auth Site URL, callback/recovery allowlist and SMTP. Google is prepared but disabled until dashboard configuration and testing. No accounts, credentials or administrators are seeded.

## Architecture and commands

Stack: React, strict TypeScript, Vite, Tailwind CSS, React Router, Framer Motion, Vite PWA, Oxlint and supabase-js. PGlite is development-only SQL test infrastructure. Viem and OpenZeppelin provide the wallet and contract interfaces. Hardhat, solc and Playwright are development tools.

- src/screens and components: existing presentation, routes and reusable UI.
- src/lib, services, hooks, context: typed client, database queries, Auth and in-memory server snapshots.
- src/types/database.types.ts: generated from migrated isolated PostgreSQL; financial rules live in SQL RPCs.
- src/data: navigation/copy/historical fixtures; no active financial fallback.
- supabase: four ordered migrations, generated consolidated installer, safe reference seeds and SQL assertions.
- tests and scripts: Auth contracts, PostgreSQL/RLS/accounting tests and generated artifacts.

```sh
npm run db:bundle  # regenerate setup.sql
npm run db:check   # reject unsynchronized installer
npm run db:types   # generate types from migrated PostgreSQL
npm run db:docs    # generate schema and policy inventory
npm run test:db    # isolated database assertions; no hosted writes
```

## PWA and account data

Production caches the app shell/assets and optional fonts. Supabase Auth/financial responses are never added to service-worker caches. Offline mutations are blocked and never replayed automatically. Retained in-memory snapshots show their timestamp/stale state. Logout clears private application state; Supabase manages its persistent session and token refresh. Old local prototype storage is discarded. Reset Demo Data is removed because stored financial records are not browser-editable.

Read [AGENTS.md](AGENTS.md) before coding. Start with [Supabase setup](docs/SUPABASE_SETUP.md), [Architecture](docs/ARCHITECTURE.md), [Database schema](docs/DATABASE_SCHEMA.md), [ERD](docs/DATABASE_ERD.md), [RLS](docs/RLS_POLICIES.md), [API](docs/API_REFERENCE.md), [Testing](docs/TESTING.md) and [Handoff](docs/HANDOFF.md). See [local test-chain setup](docs/BLOCKCHAIN.md), [Sepolia setup](docs/SEPOLIA_SETUP.md) and [Vercel deployment](docs/DEPLOYMENT.md). Historical design exports remain unchanged.

## Presentation refinement

Stockenize now opens with a three-slide introduction and first-visit account tour. Profile contains photo and preference editing, tutorial replay and test-wallet settings. For a configured preview, apply the new forward migrations and Auth redirects described in [Deployment](docs/DEPLOYMENT.md). See [Test-chain settlement](docs/BLOCKCHAIN.md) for local Hardhat and Sepolia setup.
