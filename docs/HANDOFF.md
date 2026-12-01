# Development handoff

Updated 2026-12-01. Source is migrated to real Supabase Auth and persistent PostgreSQL-backed simulated investments. Existing UI/branding/mobile/PWA structure is preserved. Read AGENTS.md, TASKS, SUPABASE_SETUP and TESTING before continuing.

## Completed

- Typed one-client SDK/configuration, ignored .env.local with supplied public project values, placeholder .env.example; no service-role/database secrets.
- Real registration/login/confirmation handling, recovery/update, restored/refreshed session, guarded routes/onboarding/logout; Google prepared but disabled, biometric unavailable.
- 16 RLS-enabled tables; exact numeric finance, UUIDs/FKs/checks/indexes/timestamp/auth triggers; new user investor role/zero wallet/empty portfolio independent of metadata.
- Three ordered migrations, generated setup.sql plus safe seed, generated database types/schema/policy inventory, ERD and nine requested backend docs.
- Authoritative quote/create/execute RPCs, wallet/transaction locks, idempotency, append-only client ledger, atomic allocation/weighted cost, expected failure without money changes and rollback on unexpected error.
- All reference screens integrated through typed services; DB market/history/settings/payment methods; timestamped snapshots, loading/errors/retry, pagination/status/date filters and receipts. No fake fallback/local settlement/reset; no offline queue or shared API cache.
- Auth/config/route/request-key tests and isolated PostgreSQL SQL assertions; SDK vendor chunk; compatible Router/cross-spawn security patches.

## Actual validation and hosted limitation

Baseline12 tests/lint/type/build passed. Current29 tests pass (including Auth contracts, both fresh SQL install paths, ownership/admin isolation, queued competing/replayed requests, failed transactions and injected rollback); lint/strict types/build pass; setup/type/schema-doc generators run. Browser public login/recovery/invalid-credential/protected-route checks passed, login bounds at 320/375/430/1280 had no horizontal overflow. Existing local prototype browser results are archived, not current financial certification.

Read-only hosted check: Auth HTTP200 (email/signup enabled, Google disabled), equities HTTP404/PGRST205. The required hosted schema is unavailable through the Data API. No schema-admin authorization was supplied; no hosted SQL/reset, admin creation, signup email or real credential change was performed. Successful hosted financial/Auth/PostgREST flows and true multi-connection scheduling remain unverified. PGlite uses Auth stubs and one connection; SDK contract tests use a fake transport.

## Continue here

B-TASK-009: an authorized administrator must run supabase/setup.sql ONCE in SQL Editor OR apply the three migrations then seed.sql; never both. Review conflicts/backups first. Configure Auth Site URL and exact /auth/callback + /update-password allowlist/SMTP/email confirmation. Explicitly enable demo_enabled only for this simulation environment. Existing pre-trigger Auth users need reviewed targeted zero-start initialization. Then run two-user hosted end-to-end, isolation/idempotency/concurrency/offline/device tests. Do not ask for secrets in Git or weaken policies to bypass missing deployment.

Important files: supabase/{config.toml,migrations,setup.sql,seed.sql,tests,README}; scripts/* generators/harness/read-only probe; src/lib/supabase.ts; services/*; context/AuthContext.tsx and DemoContext.tsx(AccountProvider); hooks/*; components/auth/ProtectedRoute; integrated screens/App; types/database.types.ts/auth.ts/runtime.ts; requestKey/authState/configuration utilities; vite.config.ts; package/lock; env example; vercel.json; docs.

Architectural decisions: three cohesive migrations; no Express; real Auth with virtual finance; DB authority, one-token/share and six-decimal quantities; seeded demo credits disabled; keep legacy useDemo presentation name but no local money engine; no unused Storage/Realtime/watchlist/notification implementation. Historical fixtures/designs remain untouched except explanatory data documentation.

Known limits: schema not deployed; Google/SMTP delivery/physical-device checks pending; four moderate upstream PWA build-tool entries remain; no real payments/trading/KYC or production financial-security claim. Existing SDK session tokens persist as requested, financial snapshots do not. Preview server was stopped after final browser verification. No app hosting/deployment/commit was performed.
