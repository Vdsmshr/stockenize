# Repository audit

## Supabase integration audit — current architecture

The records below this section preserve the earlier local-prototype audit. Its local-ledger/auth resolutions are superseded by the Supabase implementation; they are not claims about current hosted security. Current findings and evidence:

| ID | Severity | Observed / expected | Resolution and acceptance |
| --- | --- | --- | --- |
| B-AUD-001 | High | Browser storage previously authorized identity/money; require Auth and server ownership/accounting | Replaced active local engine with SDK Auth, RLS and typed services/RPCs. SQL and Auth-contract checks pass; hosted acceptance pending installation |
| B-AUD-002 | High | Local timer settled cash/holdings; require atomic authoritative outcomes | Stored pending creation and idempotent locked execution; failure/replay/rollback tests pass |
| B-AUD-003 | High | Former positive balances/holdings must not migrate into users | New Auth trigger initializes investor/zero wallet/empty portfolio; metadata ignored; tested locally |
| B-AUD-004 | High | Offline local trading was possible; require online-only operations and no stale-current/fake fallback | No API caches, explicit online guards/retry, timestamped memory snapshots and identity cleanup; source/contracts checked; device disconnect remains |
| B-AUD-005 | Medium | Docs described obsolete frontend-only architecture | README/AGENTS/current docs replaced or annotated; backend schema/policies generated; historical testing archived |
| B-AUD-006 | High | Hosted market API is absent (404/PGRST205), and no schema-admin authorization exists | Source/SQL completed locally; authorized installation and hosted two-user flows remain open B-TASK-009–012. No bypass or false success |
| B-AUD-007 | Medium | SDK increased entry above500kB | Split SDK vendor chunk; production entry ~458kB, SDK ~219kB; build passes without chunk-size warning |

## Historical frontend prototype audit

Baseline inspected on 2026-12-01, before implementation. Historical HTML and all 17 PNG exports were inspected (contact sheet); 14 are application screens and three are artwork/brand references.

| ID | Severity | Files | Observed → expected / solution | Acceptance | Status |
| --- | --- | --- | --- | --- | --- |
| AUD-001 | High | App.tsx, HomeScreen.tsx | Only home/login routes; other experiences are disconnected sheets → dedicated routes with recovery | All 14 experiences navigable | Open |
| AUD-002 | High | HomeScreen.tsx, data/shared.ts | Static alternative balances and non-reconciling units → normalized runtime ledger separate from snapshots | Purchase/top-up updates reconcile | Open |
| AUD-003 | High | LoginScreen.tsx | Login only navigates; no session or logout → typed demo session | Refresh and logout behave consistently; no credentials stored | Open |
| AUD-004 | Medium | README.md, design.md | README says no screens exist; design.md incorrectly calls historical purple file canonical → update documentation | Docs describe actual implementation | Open |
| AUD-005 | Medium | index.css, AppShell.tsx | Global text selection disabled; desktop width depends on height and may be too narrow → selectable text and capped responsive width | Keyboard focus and narrow layouts usable | Open |
| AUD-006 | Medium | HomeScreen.tsx, LoginScreen.tsx | User-facing live/KYC/custody/APY copy implies real financial infrastructure → explicit simulation disclosure | No fabricated verification or returns | Open |
| AUD-007 | Medium | public/pwa*.png, vite.config.ts | Placeholder icons; automatic worker replacement during transactions → brand icons and controlled update | Generated manifest/assets inspected; runtime offline test separately recorded | Open |
| AUD-008 | High | package.json, tsconfig.app.json | No financial tests; strict mode absent → dependency-free tests and strict typing | Tests/lint/build pass | Open |

Initial commands: npm ci failed ENOTCACHED (workbox-window 7.4.1); npm run lint/build could not start because binaries were absent. Network-enabled locked installation retried. No baseline source compiler failure inferred from missing tools.

Additional inspected finding AUD-009 (High, index.html): viewport disabled zoom with maximum-scale=1 and user-scalable=no. Removed both restrictions; acceptance: browser zoom remains available. Resolved by source inspection.

## Resolution evidence

- AUD-001: Resolved — 14 routed experiences plus profile/history/receipts; invalid routes recovered in browser.
- AUD-002: Resolved — normalized seed model and pure arithmetic/ledger; automated and browser purchase/top-up/failure reconciliation passed. Original fixtures preserved.
- AUD-003: Resolved — local demo session/profile guard, refresh persistence, logout and reset verified; credentials never saved.
- AUD-004: Resolved — README/design authority and all requested documents synchronized.
- AUD-005: Resolved for implemented baseline — 100dvh capped shell, selectable text, dialog behavior and responsive review widths verified. Broader device/accessibility checks remain TASK-009.
- AUD-006: Resolved — active routes use explicit demo copy; no live/KYC/custody/APY assertions. Historical exports unchanged.
- AUD-007: Implemented and partially validated — brand-derived icon dimensions, prompt-based updates and cached-origin navigation/trading tested. Native installation/full disconnected device validation remains TASK-010.
- AUD-008: Resolved — strict TypeScript, clean lint, production build and 12 business tests pass.
- AUD-009: Resolved — zoom restrictions removed. Physical gesture/device audit remains TASK-009.
- AUD-010 (Medium, finance.ts/TradeScreens.tsx, discovered in integration review): per-order maximum equaled wallet cap, leaving no room for fees at the highest amount. Expected: every accepted investment fits the wallet including fees. Fixed by MAX_INVESTMENT=99,502,487 with fee-inclusive ceiling; automated boundary regression passes.

The initial Open values above preserve the pre-implementation audit. This resolution section is the current status. See [reference contact sheet](reference-contact-sheet.png) and TESTING.md for inspection/validation evidence.

AUD-011 (Medium, package-lock.json): network-enabled npm audit confirmed build-tool advisories in serialize-javascript and the Workbox/glob/minimatch chain. Expected: compatible locked dependencies without known advisories. Compatible serialize-javascript patch 7.1.2 → 7.1.4 applied and build revalidated; four moderate dependency-effect entries remain. Acceptance: upstream-compatible remediation followed by clean network-enabled audit and build/tests. Status: Partial; tracked TASK-013. A forced PWA major downgrade is not an acceptable automatic fix.

AUD-012 (High, ledger.ts, discovered during final persistence review): coercing unknown enum fields through String could accept arrays such as ["BBCA"], then crash a screen expecting a string ticker. Expected: wrong-shaped stored values must reset gracefully. Fixed with strict string enum validation for ticker/profile/method/status/outcome. Acceptance: malformed array fields rejected by storage parser and enqueue; regression passes. Status: Resolved.
