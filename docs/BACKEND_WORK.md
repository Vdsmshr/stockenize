# Backend implementation audit and work log

Request dated 2026-12-01 supersedes the no-backend rule. Existing uncommitted frontend improvements belong to this workspace and are preserved.

Baseline: 12 Node tests pass, Oxlint passes, strict TypeScript passes, production build/PWA generation passes with Windows process permission. No Docker, PostgreSQL CLI or Supabase CLI was found on PATH. No schema-admin credential or Supabase connector is available. The provided publishable key is not schema-administration authorization.

Findings: B-AUD-001 High: localStorage controls authentication and money; replace with Auth/RLS/transactional RPCs. B-AUD-002 High: local timers settle money; replace with database outcomes and explicit online requests. B-AUD-003 High: seeded positive balances/holdings must not migrate to new accounts; initialize zero wallets and empty portfolios. B-AUD-004 Medium: offline cached app currently transacts locally; disable offline mutations and mark retained online snapshots stale. B-AUD-005 Medium: historical documentation describes the old model; synchronize current architecture and preserve historical evidence as such.

Checklist:
- [x] Inspect and establish baseline.
- [x] Design schema/migrations/seeds/RLS/atomic RPCs.
- [x] Generate synchronized setup SQL and validate isolated PostgreSQL behavior.
- [x] Add typed SDK services, real Auth/session and guarded async account state.
- [x] Connect screens, stored outcomes, loading/retry/offline behavior.
- [x] Update documentation and execute local validation (29 tests, lint/type/build pass).
- [ ] Authorized hosted schema deployment and successful two-user end-to-end verification; publishable key cannot perform administration.

Test dependency decision: add PGlite as a development-only embedded PostgreSQL engine because this Windows environment has no disposable local PostgreSQL/Docker. It runs real PostgreSQL SQL/RLS/PLpgSQL in an isolated WASM database without hosted writes. Auth identity functions/roles are stubbed for database tests; this does not verify GoTrue email/OAuth or real multi-connection row-lock scheduling.

Current resolution: B-AUD-001–004 addressed in source and local checks; B-AUD-005 documentation synchronized. The historical probe reported PGRST205. Current Auth settings are reachable, anonymous market access is denied, and the authorized forward migration is applied. See TESTING for exact evidence and HANDOFF/TASKS for deployment-dependent acceptance. No hosted schema changes, resets or account creations were attempted.
