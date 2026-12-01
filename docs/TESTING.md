# Testing and validation

Executed 2026-12-01 on Windows, Node 26.9.0. Tests never install/reset/write the hosted database. The hosted project has only been queried read-only for availability, plus one intentional invalid-login request with a reserved example.invalid address in the browser (no account created).

## Baseline

Before backend changes: npm test 12/12, npm run lint, npx tsc -b and npm run build passed. Vite build/preview require permission to run native Windows helpers on this host. The old local-prototype browser results are preserved in archive/TESTING_LOCAL_PROTOTYPE.md; they do not certify the new online financial flows.

## Current automated checks

- npm test: **29 passed, 0 failed** (7 Auth/config/request-key contracts; 9 reported database tests including grouping/install checks; 12 retained historical finance/ledger regressions, plus 1 real-SDK/intercepted-HTTP RPC representation contract).
- npm run lint: passes without warnings.
- npx tsc -b: passes strict typing.
- npm run build: passes, produces production PWA assets. Recorded split: entry ~458.08kB /144.80kB gzip; SDK ~218.94kB /56.78kB gzip; lazy trade ~10.48kB; CSS ~30.74kB; 15 precache entries ~3103KiB. The latest build output is authoritative if code changes.
- npm run db:bundle + db:check: synchronized consolidated installer generated from migrations/seed.
- npm run db:types: types generated from migrated PostgreSQL, including checked RPC names/argument types/names/defaults/return signatures.
- npm run db:docs: schema/policy inventory generated for 16 tables/3 views.
- git check-ignore .env.local: confirmed ignored.

The embedded database harness runs real PostgreSQL/PLpgSQL/RLS in PGlite with minimal auth.users/auth.uid/anon/authenticated stubs. Tests execute migration and consolidated fresh-install paths separately. SQL assertion files are transaction-wrapped and rollback; no hosted connection is read by the harness. There is no Docker/psql/Supabase CLI on this host, so no CLI reset or hosted migration was run.

SQL assertions cover metadata privilege rejection, default investor/zero wallet/portfolio, RLS on all tables, invoker views, NaN market rejection, two independent identities, anonymous denials, approved profile updates, blocked investor wallet/role/holding/price edits, DB-assigned admin market rights, browser-admin money denial, demo-disabled funding, valid/failed top-ups, min/cap/method checks, reference/ledger uniqueness, exact quantities/fees, insufficient cash, same-key replay/conflict, weighted costs, failed purchases, cross-user reads/settlement, and injected post-debit failure proving full financial rollback. Queued duplicate/competing requests produce one successful affordable purchase without replay/overspend. PGlite serializes its one connection: this is not proof of true multi-connection lock scheduling; confirm that against disposable/full PostgreSQL after deployment.

Auth tests use a fake SDK transport to check payloads, no privilege metadata, redirect URLs, password recovery/update/OAuth/logout calls, offline rejection, safe error mapping, session/recovery/refresh/logout decisions, protected-route decisions, invalid configuration and stable uncertain-response keys even when sessionStorage is unavailable. They do **not** verify actual email delivery, successful hosted signup/login, token signing, OAuth or SMTP. Historical local-ledger tests remain regressions for fixtures; the application no longer imports that engine.

## Hosted read-only probe

`node scripts/check-supabase.mjs` with the provided publishable key returned:

- /auth/v1/settings: HTTP200, email enabled, signup allowed, Google disabled.
- /rest/v1/equities?select=symbol&limit=1: HTTP404, PGRST205 (table/API schema absent).

No schema administration or test-user creation was attempted. Therefore successful hosted onboarding, purchase, funding, portfolio/history and live PostgREST/RLS/JWT behavior remain unverified. Do not bypass this with an anonymous/service-role policy or fake fallback.

## Browser checks actually executed

Production preview at 127.0.0.1:4173, through CUA:

- Upgraded the previously cached local-demo version through the PWA update prompt; new Supabase welcome/sign-in UI loaded.
- Verified real-account/simulated-investing disclosure, labeled email/password form, disabled Google button and unavailable-biometric explanation.
- Opened password recovery sheet, verified recovery-email input and Escape dismissal/focus restored to Forgot password.
- Submitted a nonexistent reserved example.invalid account; Supabase returned the mapped “Email or password is incorrect” message. No real credentials were used or saved.
- Navigated to /portfolio signed out; redirected to /login, with no fake holdings/balance.
- /update-password without a valid session showed an expired/invalid-link error; no credential change was attempted.
- Login measured at 320/375/430/1280 widths with no document/main horizontal overflow; inspected375×875 rendering; viewport override reset.

Post-browser source hardening also restricted recovery mode to an authenticated SDK event (not merely visiting a URL), added storage-unavailable intent-key stability, numeric constraints and explicit SDK chunking. Contract/SQL/compiler/build checks cover those changes; successful hosted flows still require deployment.

## Remaining acceptance procedure

After an authorized administrator installs exactly one SQL path, reference seeds and correct Auth URLs/SMTP, create two accounts and verify email, login/session refresh, onboarding resume, recovery/update/logout. Check isolated rows/forbidden writes through actual JWTs/PostgREST; opt in demo funding only in a designated simulation environment. Test top-up → insufficient recovery → review → stored processing/result → portfolio/history; uncertain network response/idempotency, changed quote, disabled demo config and concurrent sessions. Test physical device offline blocking/reconnect reads, no API shared caching, identity switch cleanup, update during requests, native install/safe areas, keyboard/zoom/screen reader/contrast. Never reset the hosted project.

Compatible dependency updates removed newly surfaced Router/cross-spawn high/critical entries; install/update audit reports four moderate upstream PWA-tool entries remaining. No clean-security-audit claim is made. Details in SECURITY.md/DECISIONS.md.

Final production verification loaded the matching final entry bundle through the worker update prompt, displayed the sign-in form and produced no browser error/warning entries. Preview was then stopped. Final PWA generation:15 precache entries (~3103.33KiB). The real-SDK RPC contract also checks explicit object representation for composite-returning functions.
