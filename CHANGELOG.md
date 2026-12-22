# Changelog

## Profile and onboarding

- Made display names optional during onboarding and added a way to continue with the current profile.
- Fixed name-only edits when the atomic profile RPC is missing by using the existing owner-scoped profile endpoint.

## Sepolia deployment preparation

- Added issuer-paid ERC-1155 allocations with one-time wallet challenges, durable broadcast tracking and finalized receipt reconciliation.
- Enforced Sepolia on Vercel and loopback Hardhat for development. Added deployment recovery, public provenance and guarded scheduled reconciliation.
- Added wallet selection and Sepolia switching, automatic balances, and pending and finalized receipt details.

## 2026-12-19 - Purple brand and optional test-chain purchases

- Restored the supplied purple palette, wordmark, emblem, Stitch welcome illustration and PWA assets.
- Added password confirmation, verification resend, in-dialog recovery feedback, and explicit processing actions.
- Added ERC-1155 test tokens and verified receipt reconciliation for wallet-authorized allocations. The forward PostgreSQL migration pins settlement mode and protects pending cash reservations.
- Fixed platform-dependent SQL bundle checks and the Windows Vite config loader issue. Added contract, database integration and browser regression coverage.
- Applied the approved forward migration after the hosted database connection recovered. Verified two Dashboard-confirmed users, password update, demo funding and purchase, receipt isolation and a single debit after duplicate requests from two tabs.

## 2026-12-01 — Supabase integration

### Added

- Typed Supabase client, real email/password Auth, confirmation/recovery/update, restored sessions and route guards; Google integration prepared but disabled pending provider setup.
- Sixteen-table PostgreSQL schema, three invoker views, ownership/admin policies, restricted grants, user initialization trigger and atomic quote/purchase/funding/settlement functions.
- Three versioned migrations, generated fresh installer, safe simulated reference seed, schema-derived types/docs, isolated PostgreSQL/RLS/rollback tests and SDK Auth-contract tests.
- Backend setup, schema, ERD, migration, authentication, policy, API, business and deployment documentation.

### Changed

- All account/market/trading screens query services; holdings/cash/history are server-backed with loading/error/retry states and no fixture fallback.
- New accounts start at zero; database-controlled demo funding is disabled until explicitly enabled. Financial snapshots are memory-only; opaque retry keys are not an offline queue.
- Offline money requests are blocked; Auth/financial responses remain outside shared service-worker caches; updates wait for active requests.
- Supabase SDK is a separate cached vendor chunk. Compatible Router/cross-spawn security patches applied.

### Removed

- Active simulated login, local-money timer settlement and browser Reset Demo Data. Historical fixtures/ledger tests remain references only.

### Security

- No client balance/holding/ledger/role writes. Metadata cannot grant admin/funds. RPCs enforce ownership, exact math, locks, idempotency and rollback; privileged execution is narrowly granted.
- Hosted schema deployment/email/OAuth/PostgREST verification remains manual; the provided publishable key does not grant schema administration. Four moderate upstream PWA-tool advisory entries remain.

## 2026-12-01

### Added

- Typed demo account, pure ledger/financial helpers, validated versioned local persistence and reset.
- Routed welcome/onboarding/market/details/portfolio/trading/funding/outcomes, profile, history and receipts.
- Dependency-free critical regression suite and persistent project documentation.
- Brand-derived PWA icons and user-controlled service-worker update prompt.

### Changed

- Dashboard and login reuse existing controls with shared runtime account data instead of disconnected sheet previews.
- One demo token represents one share; normalized starting positions and valuations replace inconsistent runtime snapshots. Historical exports remain preserved.
- Desktop shell is a capped portrait column; trading code loads separately; local SVG icons remove network font dependence.

### Fixed

- Cash/fees/allocations/average costs and portfolio totals now reconcile; failed/replayed transactions do not debit twice.
- Invalid state/ticker/order recovery, insufficient-cash continuation and refresh persistence.
- Focus/labels/statuses/dialog scroll behavior, reduced motion, selectable text and enabled viewport zoom.
- Outdated README and contradictory palette authority.

### Removed

- Unsupported live-market, KYC/custody/regulatory/APY claims and disconnected withdrawal/analytics preview actions from active UI.

### Security

- Demo credentials never persisted; stored state parsed/validated and unknown properties discarded. This remains an editable local prototype, not production financial security.

- Compatible serialize-javascript patch 7.1.2 → 7.1.4 resolves the low advisory. Four moderate PWA build-tool audit entries remain; breaking automatic remediation was not applied.
- Maximum investment reserves wallet capacity for the fee; near-cap funding explains when the investment must be adjusted.

## Presentation refinement

- Added a branded launch, illustrated introduction, dedicated recovery page, personalized Home greeting and guided account tour.
- Standardized the interface on local Inter Variable and Font Awesome SVG icons. Reused supplied issuer logos across screens and added shared headings and transaction rows.
- Added private avatar storage and atomic profile edits. Account refresh preserves visible snapshots and retries when the connection recovers.
- Added injected test-wallet settings and automatic status checks for open chain receipts. Kept the existing allocation and accounting safeguards.
