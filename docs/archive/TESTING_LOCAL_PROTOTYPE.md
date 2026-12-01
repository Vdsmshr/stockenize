# Archived local-prototype execution record

This document records the pre-Supabase implementation only. Its successful local-money/offline flows are not validation of the current backend application. Current results are in ../TESTING.md.

# Testing and validation

Executed 2026-12-01 on Windows, Node 26.9.0. Results below are evidence, not intended test outcomes.

## Baseline

1. `npm ci`: initial sandbox install failed ENOTCACHED for workbox-window, with EPERM cleanup warning. Retried with network/process permission: installed 368 packages successfully. Install reported 5 vulnerabilities (1 low, 4 moderate); no automatic upgrades applied.
2. Initial `npm run lint` / `npm run build`: binaries missing before successful install. After install, lint passed; baseline TypeScript compiled but Vite's restricted process execution failed with spawn EPERM / native dependency loader message. With process permission the production build passed.
3. `npm audit --json` later returned zero in the restricted environment; this is not treated as a verified clean network-enabled dependency audit.

## Automated regression

```sh
npm test
npm run lint
npm run build
```

`npm test`: **12 passed, 0 failed**. Native Node test runner with TypeScript stripping; no test dependency. `--test-isolation=none` avoids Windows sandbox child-process restrictions. The first subprocess-isolated attempt failed spawn EPERM; no application test failed in that attempt because tests never started.

Coverage: normalized quote/fee ceiling/valuation/average/IDR formatting; NaN/Infinity/negative/fractional/out-of-range input; immutable purchase updates and replay; weighted costs on repeated purchases; failed and underfunded orders preserve cash/holdings; top-up credit/failure/wallet overflow; malformed order/parallel submission/session/profile rejection; versioned storage roundtrip and pending-resume; corrupt/version-invalid schema; discarding unknown credentials/properties.

`npm run lint`: passed with no warnings after fixes. `npm run build`: passed with strict TypeScript and PWA generation (Windows requires process permission). Final recorded bundle: ~445.81 kB entry JS (~140.99 kB gzip), ~9.57 kB lazy trade chunk, ~29.54 kB CSS, ~5.65 kB Workbox helper. PWA precached 14 entries (~2875.38 KiB, including existing large logo files). No historical artwork in runtime bundle. Subsequent build output is authoritative if sizes change.

## Browser acceptance scenarios actually executed

Production preview served at localhost:4173, browser automation via CUA:

| Scenario | Acceptance / actual result |
| --- | --- |
| Register → profile → dashboard | Fictional login and nickname saved, profile completed; initial account value Rp1.848.075 (cash Rp1.500.000 + equities Rp348.075) |
| Market empty and reset | Unknown search produced 0 of 4 and reset restored listing cards |
| BBCA detail → purchase review | Rp100.000 / Rp8.750 = 11.428571 tokens; fee Rp500; debit Rp100.500; confirm disabled until acknowledged |
| Purchase + refresh + portfolio | Processing shown, refresh restored successful receipt; cash Rp1.399.500; BBCA 46.428571 units, cost/average/market values updated |
| TLKM deliberate failure | Failed receipt displayed zero applied debit; cash stayed Rp1.399.500; no TLKM allocation |
| Insufficient → add funds → return | Rp2.000.000 TLKM order required Rp2.010.000; Rp610.500 shortfall prefilled; top-up credited exactly; original amount retained on review |
| Funded purchase | TLKM success consumed Rp2.010.000, leaving Rp0; history showed both successes, top-up and failure with IDs/times |
| Invalid recovery | Unknown ticker explained unavailable equity; unknown transaction explained missing data; invalid review amount redirected to validated buy form |
| Session + dialog | Logout returned public welcome; recovery sheet clearly said no email; Escape closed dialog and focus returned to Forgot password; demo login restored same holdings |
| PWA update | New production build prompted Reload to update; clicking applied new SVG-icon version and retained account state |
| Cached-origin operation | Stopped preview process; TCP port 4173 confirmed unavailable. Reloaded home from cached shell; navigated market and previously unvisited GOTO detail; funded Rp100.500; bought 2000 GOTO for Rp100.000+Rp500, receipt success/cash Rp0. Passed with local origin unavailable |
| Reset | Explicit confirmation reset test account and returned welcome; no test state remains active |

Browser console inspection during initial principal flows found no warnings/errors. Automation sometimes encountered transient stale-node errors during fast route changes; fresh snapshots and retry succeeded. They were not treated as passed checks until visible results were obtained.

## Responsive and accessibility checks

Review route measured at widths 320, 360, 375, 390, 430, 768 and 1280 (height 900). Document scroll width did not exceed viewport; main content width equaled main viewport at each size (desktop cap 512 CSS pixels). Dashboard visually inspected at 375×875; desktop review at 1280×900. Tall content scrolls independently above navigation. Temporary browser viewport overrides were reset.

Source/accessibility checks: visible label associations, native radio/checkbox controls, disabled confirmation, signed changes, local SVG icons, route focus/title, reduced-motion handling, enabled zoom/text selection, safe-area shell and native dialog semantics. Escape/focus restoration verified in browser. This is not a complete WCAG conformance audit.

## Remaining verification limits / procedures

- Cached-origin test proves service-worker shell, route and local-ledger operation with server stopped. Browser-wide network disconnect was unavailable in the automation surface; full airplane-mode/font-first-load/device-offline testing remains **unverified**.
- Native install/launch, maskable crop on actual launchers, iOS keyboard/safe areas, 200% text zoom, screen readers, formal contrast audit and update during an in-flight order remain manual checks.
- Corrupt/schema storage and pending idempotence are unit-tested; browser storage-full/blocked permissions and cross-tab behavior are not tested. Multi-tab is unsupported.
- No persisted browser automation suite is introduced; the table is an execution record. Future maintained UI tests should cover routes, form validation, refresh, failure, top-up recovery, logout/reset and responsive bounds.
- Repeat production preview online, allow worker activation, reload, then stop the server or go airplane mode and verify all purchase/funding routes. Use a fresh browser profile to check first install and font fallback. Never claim offline/native support beyond executed scenarios.

Final dependency check: network-enabled npm audit confirmed the original 5 advisory entries. Applied the compatible serialize-javascript patch (7.1.2 → 7.1.4); npm update then reported 4 moderate entries remaining in the Workbox/glob/minimatch build-tool chain. No dependency was added. No forced PWA downgrade or major transitive override was applied. Final npm test (12/12), lint and production build passed after this patch and fee-inclusive purchase cap. The last cap/near-wallet-limit UI change has unit/compiler coverage; earlier principal browser-flow results apply to the same route/ledger design.

Final storage review added strict string enum checks and a malformed-array regression: ticker/profile/status/outcome arrays cannot coerce into allowed strings. Final core count is 12 passing tests.
