# Testing

Run the local suite with Node 22.18 or newer and the locked npm dependencies.

```sh
npm ci
npm test
npm run test:db
npm run chain:compile
npm run test:chain
npm run db:check
npm run lint
npm run build
npx playwright install
npm run test:browser
```

The database suite uses real isolated PostgreSQL through PGlite, a stubbed Auth schema and one connection. It executes the ordered migrations and consolidated installer separately. Assertions cover zero-start accounts, ownership/grants, accounting, idempotent submissions, queued competing requests and rollback. True independent database-connection stress tests and live Supabase Auth belong to hosted acceptance.

The chain integration uses a disposable Hardhat HTTP RPC and a separate PGlite database. It deploys the compiled contract, checks registration, issuer and pauser permissions, verifies signature-bound quantity, balances and supply, checks nontransferability and deduplication, and exercises reservation, event verification, atomic debit and expiry.

Playwright serves the production build. Public scenarios cover three engines, 320/360/375/390/412/430/768/1024/1440 CSS-pixel viewports, native dialog keyboard behavior, guarded direct links, manifest/icons and a Chromium offline shell reload. The optional `STOCKENIZE_HOSTED_PROBE=true` enables one deliberately invalid sign-in against the configured project. Set the matching browser executable paths if using already-installed engines instead of Playwright's bundled distributions.

The live npm audit for runtime dependencies reported zero findings. The full audit reported four moderate entries in the Workbox/glob dependency chain and three high entries in the local Hardhat/Zod 3 chain. Hardhat's incompatible major downgrade and the PWA plugin downgrade were left out. Patched Zod 4 satisfies the wallet library's optional peer. The patched Solidity compiler uses a compatible temp-file dependency override. The build reports one dependency-resolution warning for a Node worker module that is absent from the emitted browser files. Solidity reports a future keyword warning in OpenZeppelin.

## Authenticated acceptance

The opt-in `tests/browser/demo.spec.ts` uses two dedicated confirmed accounts on a designated demo database with simulated funding enabled, chain settlement disabled and the latest migration applied. Start with an empty, zero-balance first account. Supply the variables below privately in the ignored `.env.qa.local` file and run `npm run test:browser -- --project Chromium demo.spec.ts`. The workflow creates real **simulated** ledger entries in that database.

```dotenv
STOCKENIZE_E2E_DEMO=true
STOCKENIZE_E2E_EMAIL=
STOCKENIZE_E2E_PASSWORD=
STOCKENIZE_E2E_OTHER_EMAIL=
STOCKENIZE_E2E_OTHER_PASSWORD=
```

The workflow takes mobile and desktop screenshots of account journeys. Tracing is disabled for this scenario. A separate signed-in browser walkthrough exercised the same simulated order lifecycle against hosted Supabase and checked duplicate submission from two tabs, receipt isolation and a password change. Confirmation email delivery, password recovery email delivery, Google OAuth, actual wallet extensions and Sepolia require their configured environments. See [Final QA](FINAL_QA_REPORT.md) for observed results.

## Hosted probe

`npm run backend:check` uses `.env.local` or the current environment. It checks public Auth settings and expects anonymous equities access to be denied with 401/403 and 42501. This probe makes no account or database changes. Use the dedicated demo account walkthrough to verify authenticated PostgREST access separately.
