# Testing

## Sepolia release checks

- `npm test` passed 32 tests. `npm run test:chain` passed 13 tests, including a startup check of the compiled Node allocation handler. Lint, the production build and `db:check` passed.
- A disposable Hardhat deployment registered all four seeded instruments. Its second run reused the deployment and broadcast zero transactions. The Etherscan standard JSON input reproduced the deployment bytecode exactly.
- The chain suite covers a real local ERC-1155 mint paid by the issuer, an unchanged recipient gas balance, single-use ownership proof, blocked competing reservations, recovery from a missing broadcast hash, exact canonical receipt verification, expiry and rejection of mainnet RPC responses before deployment or submission. Supabase Auth and PostgREST were outside that isolated PostgreSQL run.
- The public browser suite passed 16 cases across Chromium, Firefox and WebKit with five skips. It used the installed browser executable overrides. The live Auth cases were opt-in and the offline shell case runs in Chromium.
- A BBCA purchase through the local app produced a finalized Sepolia mint of 1,142,857 base units. Server reconciliation verified the canonical allocation, stored the matching receipt hash in hosted Supabase and applied one Rp10,050 ledger debit. Public Vercel execution and scheduled reconciliation still require the configured Preview walkthrough in [Sepolia setup](SEPOLIA_SETUP.md).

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

Playwright serves the production build. Public scenarios cover three engines, 320/375/390/430/768/1024/1440 CSS-pixel viewports, onboarding keyboard controls, dedicated recovery navigation, guarded direct links, manifest/icons and a Chromium offline shell reload. The optional `STOCKENIZE_HOSTED_PROBE=true` enables one deliberately invalid sign-in against the configured project. Set the matching browser executable paths if using already-installed engines instead of Playwright's bundled distributions.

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


## Presentation refinement validation

The Chromium account fixture intercepts Supabase Auth, PostgREST and Storage and injects an EIP-1193 provider. It checks recovery request routing, focus-triggered account refresh, first-visit tutorial and replay, profile edits, photo validation and lifecycle, wallet connect/network/account changes and disconnect, and the main account layouts at the seven target widths. Playwright writes 390 px and 1440 px screenshots to `test-results/`.

The fixture returns a missing-function response for the profile RPC. It covers Auth registration, continuing onboarding with the existing profile after a failed customization, retrying a name-only save after a Data API error, and reading the saved name after reload. The hosted read-only probe confirmed signup is enabled and a catalog check confirmed the profile migrations are pending. Live registration email delivery is still open.

The isolated database suite also covers private avatar bucket policy and atomic profile RPC rollback. Storage HTTP enforcement, SMTP delivery, hosted callbacks, a real wallet extension, and Sepolia finality still require the designated preview environment. The browser fixture and local EVM suite cover different parts of that end-to-end path.

The refinement run passed 32 application and PostgreSQL tests, 6 local EVM checks, and 17 Playwright checks with 10 configured skips. Lint, the generated installer check and the production build passed. The local deployment returned all four registered symbols on chain 31337. The production entry chunk was 416 kB minified and 126 kB gzip.
