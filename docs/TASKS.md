# Actionable tasks

Backend request supersedes former local-auth/local-ledger acceptance. TASK-001–008 record completed prior UI groundwork; their historical test evidence is archived and is not hosted validation.

- [x] B-TASK-001 Inspect repository, preserve existing work and establish baseline (B-AUD-001–005).
- [x] B-TASK-002 Build normalized 16-table schema, constraints/indexes/timestamps and zero-start trigger (FR-002/008).
- [x] B-TASK-003 Implement RLS/grants, DB-controlled admin lookup and atomic idempotent RPCs/views (FR-004/005/007).
- [x] B-TASK-004 Create safe reference seed and generated fresh installer; execute both installation paths locally (FR-008).
- [x] B-TASK-005 Configure ignored public client env, typed SDK/services, Auth/session/recovery/guards (FR-001).
- [x] B-TASK-006 Connect all existing screens, market/settings/funding/history/receipts; add errors/retry/stale/offline handling (FR-002–006, NFR-003).
- [x] B-TASK-007 Execute PostgreSQL/RLS/accounting/Auth-contract checks and public browser tests; strict build/lint (NFR-001/002).
- [x] B-TASK-008 Synchronize architecture/schema/API/security/deployment docs and handoff (FR-008, NFR-004).
- [ ] B-TASK-009 Authorized administrator: install setup.sql OR migrations+seed in hosted project, inspect conflicts first; never both and never hosted reset (NFR-005).
- [ ] B-TASK-010 Configure Site URL/redirects/SMTP/email confirmation; test successful registration/recovery/session/logout using two real test accounts (FR-001, NFR-005).
- [ ] B-TASK-011 Opt in demo_enabled only for a designated virtual-money environment; run hosted two-user RLS/PostgREST/full purchase/top-up/history tests and true multi-connection concurrency (FR-004–007).
- [ ] B-TASK-012 Review/backfill only intended pre-existing Auth users if needed; never import old local money or promote from metadata (FR-002/008).
- [ ] B-TASK-013 Physical-device full disconnect/native installation/update/safe-area/keyboard/zoom/screen-reader/contrast checks (NFR-002/003).
- [ ] B-TASK-014 Resolve four moderate upstream PWA build-tool advisories with compatible versions; no forced major downgrade (ADR-015).
- [ ] B-TASK-015 Enable/test Google only if desired after provider configuration; flag remains disabled. No claim of working OAuth yet (FR-001).

Next task is B-TASK-009. Hosted deployment and successful Auth/financial end-to-end validation cannot be completed with the publishable key alone. Local validation is complete; future sessions must preserve this boundary and not weaken RLS or invent success.
