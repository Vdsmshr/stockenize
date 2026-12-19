# Stockenize final QA

## Findings and fixes

| Original issue | Severity | Root cause | Implemented fix | Verification |
| --- | --- | --- | --- | --- |
| Blue app and installed icons differed from the supplied brand | Medium | Theme and raster assets predated the purple requirement | Restored the four supplied colors, Inter and JetBrains Mono roles, cropped wordmark/emblem, favicon, PWA icons and welcome artwork | Checked the production manifest and images and compared the public screen captures with local Stitch exports |
| Registration and recovery needed clearer feedback | Medium | No confirmation field or resend action, and recovery errors appeared behind the dialog | Added confirmation and SDK resend, kept errors in the active dialog, exposed profile password changes and kept Google hidden while unconfigured | Auth contract tests, real invalid login and public recovery browser tests |
| Safari-family recovery dialog lost its return focus | Medium | WebKit did not focus the trigger button before opening the native dialog | Return focus explicitly to the recovery trigger when the dialog closes | Reproduced in WebKit and passed after the fix in Chromium, Firefox and WebKit |
| Reviewed prices and retries were fragile | High | Creation could accept a newly changed price, and mounting the processing route could execute a stored request | Verify reviewed price and fee at creation, use the same idempotency intent on uncertain retry, and require explicit execution or reconciliation | Review mismatch and ledger assertions, pending route checks and an opt-in two-account browser scenario |
| Educational on-chain purchases were missing | High | Purchases settled only in PostgreSQL | Nontransferable ERC-1155, one cash reservation, signed allocation, verified receipt reconciliation, transaction details and finalized balance checks | Compiled Solidity ABI; real Hardhat minting, pause, authorization, replay, reservation, expiry and exactly-once debit tests |
| Windows build and installer checks failed | Medium | Vite config bundling hit a native-module loader error, and SQL comparisons were newline-sensitive | Native Vite config loading and canonical SQL newline handling | Fresh npm install, build and both schema installation tests passed |
| Hosted market was previously reported as absent | High | Prior probe returned PGRST205; current schema was already present, and SQL admin authentication initially failed during this run | Verified the existing schema, took the authorized scoped backup and applied only the forward migration | Auth settings HTTP 200; expected anonymous Data API denial HTTP 401/42501; SQL connector recovered and the hosted forward migration succeeded |

## Validation totals

- `npm test` passed 30 of 30. The separate database command passed 9 of 9 and overlaps the main suite.
- `npm run test:chain` passed 6 of 6 on a disposable EVM and PostgreSQL. The deploy script also registered all four seeded instruments on a separate local network.
- The automated public-browser run passed 14 tests with seven intentional skips across Chromium, Firefox and WebKit. A separate browser walkthrough against hosted Supabase passed the two-account acceptance scenario below.
- `npm ci`, `npm run db:check`, `npm run lint`, and the strict TypeScript/Vite production build passed.
- The live audit led to a Vite 8.3.7 patch, a Solidity compiler patch and compatible dependency changes. The remaining development advisories are listed in [Testing](TESTING.md).

## Hosted Supabase and deployment

- The hosted forward migration was recorded as version `20261219145114`, corresponding to repository file `20261219000100_blockchain.sql`. Earlier objects were already installed outside migration history. Reconcile that history before using CLI push on this project.
- Existing wallet and transaction data matched their pre-upgrade checkpoints. The project retained nine transactions, two orders, one holding and eight ledger entries. Chain mode is disabled. The allocation table enables RLS, with finalization permitted only to the service role. Read-only hosted SQL assertions verified that two simulated authenticated identities each saw only their own wallet and could obtain a valid BBCA quote.
- Supabase Auth reports public email signup allowed, automatic public confirmation disabled and Google disabled. Two dedicated QA users were created and confirmed in the Dashboard without sending mail. Both signed in, onboarded and signed out from the production build served locally. Reload restored the first session. The second user changed its password while signed in and signed in again with the new password. Email verification, recovery delivery and deployment callback configuration remain open.
- Vercel Preview deployment was unavailable in this workspace. The production build was served by Vite Preview in browser testing. Sepolia, a physical wallet extension, native installation and a cross-version PWA update still require staging or device access.

## Two-account browser acceptance

- Both QA wallets started at Rp 0. The first user searched the live market for BBCA, reviewed a server quote, saw the insufficient-balance state and topped up Rp 200.000 in demo cash.
- A deliberately failed purchase applied Rp 0 and left Rp 200.000 available. The next order survived a reload as pending. Submitting it from two browser tabs produced the same successful receipt in both tabs.
- The hosted ledger contains one Rp 200.000 credit and one Rp 100.500 debit for the first user, including the Rp 500 fee. The resulting holding is 11.428571 BBCA demo tokens, and the remaining wallet balance is Rp 99.500. The successful receipt opened from completed activity and agreed with the portfolio.
- The second user saw no transactions, could not open the first user's receipt and retained a zero balance with zero ledger entries. The signed-out receipt URL redirected to sign-in.
- Fifteen hosted walkthrough screenshots were saved. The dashboard, market, portfolio, activity and purchase receipt also fit a measured 390 px browser frame without horizontal overflow. The duplicate-submit check used real hosted requests from two tabs. Database-session timing was not instrumented.

## Reference screens

Each reference below was reviewed from the local exports. The deployed Stitch project URL was inaccessible during the audit.

| Reference | Compared design elements | Current browser evidence |
| --- | --- | --- |
| Splash and welcome | Purple illustration, wordmark, headline and primary CTA | Mobile and desktop captures and nine viewport checks |
| Login | Centered brand card, lavender field surfaces, password control and purple action | Mobile and desktop captures, recovery focus, invalid credentials and registration validation |
| Investor onboarding | Investor type and risk groups, form hierarchy and continue action | Completed for both confirmed QA accounts |
| Home dashboard | Account totals, holdings, market cards and bottom navigation | Signed-in desktop capture and 390 px layout check |
| Market explore | Search, industry filters, compact equity listings and status | Hosted BBCA search returned one match. Checked at 390 px |
| Stock detail | Ticker, chart, holding data and buy action | Hosted BBCA details and purchase entry captured |
| Buy fractional token | Amount presets, live quote and compact summary | Hosted quote displayed and captured |
| Review purchase | Fee and debit rows, acknowledgment and explicit CTA | Hosted review and confirmation captured |
| Processing purchase | Stored pending status and explicit operations | Survived reload. Exercised duplicate submissions from two tabs |
| Purchase success | Stored completion, receipt, allocation and portfolio links | Consistent receipt in both tabs. Verified one ledger debit and the 390 px receipt layout |
| Insufficient balance | Shortfall, funding continuation and edit action | Zero-wallet message and funding handoff captured |
| Add funds | Amount, mock payment options and funding action | Rp 200.000 demo credit settled once |
| Portfolio | Account value, average cost and per-asset allocation | Hosted BBCA holding displayed. Checked at 390 px |
| Transaction failure | Stored failure reason and retry navigation | Rp 0 applied, balance preserved and retry captured |
| Brand logo | Supplied purple emblem and wordmark | Rendered logos, favicon, icon dimensions and manifest checked |

The reference exports contain sample KYC, custody, yield and payment claims. Stockenize presents actual simulation states and uses existing server data for financial amounts.

## Acceptance checklist

- [x] Purple brand, logo, browser metadata and PWA assets restored.
- [x] Protected URLs return signed-out users to sign-in. Registration validates confirmation, and recovery can trap and restore focus.
- [x] Schema installation, generated types and RLS pass local checks. The approved forward migration is installed on the existing Supabase project.
- [x] Virtual funds, quotes, ledger behavior, isolation, rollback and idempotency pass SQL tests.
- [x] ERC-1155 issuance, contract pause, exact quantity, event and one-time cash reconciliation pass local integration tests.
- [x] Production build and public production-preview journeys exercised.
- [x] Confirmed-user sign-in, onboarding, session restoration, signed-in password change, logout, browser purchase/top-up and receipt isolation against hosted Supabase.
- [x] Desktop private-screen capture and 390 px layout checks on the main signed-in routes.
- [ ] Public email registration and recovery delivery, deployment callback verification and isolated database-connection stress testing.
- [ ] Physical-device safe area, keyboard, installation and update acceptance.
- [ ] Authorized Vercel Preview and Sepolia wallet acceptance.

See [testing commands](TESTING.md), [hosting steps](DEPLOYMENT.md), and [local and Sepolia setup](BLOCKCHAIN.md).
