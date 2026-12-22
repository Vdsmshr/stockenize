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
- [x] B-TASK-009 Verify the existing hosted schema and apply only the approved forward migration after backup (NFR-005).
- [ ] B-TASK-010 Verify Site URL, redirects, SMTP and public registration/recovery delivery. Two Dashboard-confirmed users passed hosted onboarding, session restoration, password change and sign-out (FR-001, NFR-005).
- [ ] B-TASK-011 Finish instrumented independent-connection concurrency testing. The designated demo environment passed two-user hosted Auth, PostgREST, purchase, top-up, receipt and history checks. Requests from two tabs resulted in one ledger debit (FR-004–007).
- [ ] B-TASK-012 Review/backfill only intended pre-existing Auth users if needed; never import old local money or promote from metadata (FR-002/008).
- [ ] B-TASK-013 Physical-device full disconnect/native installation/update/safe-area/keyboard/zoom/screen-reader/contrast checks (NFR-002/003).
- [ ] B-TASK-014 Resolve four Workbox/glob and three Hardhat/Zod development advisory entries when compatible updates are available. The current runtime audit passes.
- [ ] B-TASK-015 Enable/test Google only if desired after provider configuration; flag remains disabled. No claim of working OAuth yet (FR-001).

- [x] B-TASK-016 Restore the supplied purple brand, logo derivatives, favicon, manifest and local Stitch public-screen cues.
- [x] B-TASK-017 Integrate optional test-chain allocations and reserve/reconcile RPCs. Verify contract and ledger behavior locally.
- [x] Implement issuer-funded allocation, one-time wallet verification, durable broadcast tracking and Sepolia-only hosted network guards.
- [ ] B-TASK-018 Configure the authorized Sepolia and Vercel Preview environments. Verify wallet extension, confirmed receipts and update flow in staging.

See [Final QA](FINAL_QA_REPORT.md) for the current hosted and browser results.

- [x] Implement the lecturer presentation refinement and forward profile migrations in the workspace.
- [x] Support name-only edits and onboarding with the current profile on the base Data API.
- [ ] Apply the profile migrations to an authorized preview Supabase project and verify image upload/replacement/removal and owner isolation against real Storage.
- [ ] Verify mailed recovery with configured SMTP, a browser extension against a disposable local Supabase project, and Sepolia settlement from Vercel Preview.
