# Architectural decisions

## ADR-001 — Normalize historical snapshots (Accepted)

Context: fixture balances/quantities disagree. Alternatives: mutate originals, derive from their displayed valuations, or keep a separate runtime model. Selected: separate typed seeds plus pure ledger. Preserves design evidence and produces reconcilable screens. Consequence: runtime copy is explicit; source snapshots are not synchronized automatically.

## ADR-002 — One token per share, microtoken precision (Accepted)

Context: detail HTML explicitly says one token is one share; purchase arithmetic contradicts it. Alternatives: infer 1:1000 token ratio from purchase screenshot or follow explicit detail specification. Selected: 1:1, integer microtokens, floor allocations, ceil 0.5% fees, integer-rupiah cash. Rp100.000 at Rp8.750 becomes 11.428571 tokens, not .0114. Seed counts BBCA35/BBRI10 follow source count labels; GOTO12.5 retained. Consequence: reference displayed valuations are replaced only in runtime, rounding residual stays in cost basis. No slippage at fixed prices.

## ADR-003 — Context plus pure state transitions (Superseded by ADR-010)

Context: no backend and few assets. Alternatives: Redux/external store or local preview state. Selected: React context, functional updates, enqueue/settle pure functions, one pending order, UUID transaction IDs. Rationale: coherent math without a new dependency. Consequence: one browser tab is supported; production concurrency requires a server ledger.

## ADR-004 — Route complex flows, keep brief dialogs (Accepted)

Context: sheet-only market and funding previews have no browser-history semantics. Selected: routes for all 14 experiences, URL order amounts/IDs, native sheets only for authentication explanations. Alternatives: large dashboard component or nested modal router. Consequence: review refresh needs no hidden state, stale/invalid routes recover; screen exports may share files without implying partial implementations.

## ADR-005 — Current blue brand outranks historical purple (Accepted)

Context: logo and implemented CSS disagree with historical DESIGN.md. Selected: CSS/design.md/logo as authority; original exports unmodified. Consequence: navy text, blue actions, restrained teal/cyan accents, local SVG icons; no fabricated custody badges/returns.

## ADR-006 — Versioned local demo and deliberate worker updates (Local financial persistence superseded by ADR-010; deliberate updates retained)

Context: refresh resilience needed without sensitive identity data. Selected: whitelisted localStorage schema v1, mock alias/session, no credential persistence; prompt worker update with pending-order guard. Alternatives: session-only state, automatic page reloads. Consequence: storage eviction/tampering remains possible, old invalid versions reset, interrupted pending simulations resume locally.

## ADR-007 — Dependency-free critical tests (Accepted)

Context: no test harness and no need for UI test dependency. Selected: Node's test runner with native TypeScript stripping and no subprocess isolation, compatible with restricted Windows process execution. Consequence: Node 22.18+ required for test command; browser checks are documented manual automation rather than a committed Playwright dependency.

## ADR-008 — Fee-inclusive investment cap (Accepted)

Context: an investment equal to the wallet cap could never be funded after fees. Selected: maximum investment floor(walletCap × 10000 / 10050) = Rp99.502.487, with total exactly Rp100.000.000 after the rounded fee. Top-ups retain the separate wallet cap. Consequence: purchase and funding limits validate separately; near-cap users who cannot fit a minimum top-up must adjust the order. Boundary regression covers the maximum quote.

## ADR-009 — Patch within dependency compatibility (Accepted)

Context: network-enabled npm audit confirmed 5 advisory entries in PWA build tooling. Selected: update serialize-javascript from 7.1.2 to compatible 7.1.4, no added packages. Remaining glob/minimatch fixes exceed Workbox's declared major ranges; npm recommends a breaking PWA plugin downgrade. Do not force a downgrade or unsupported transitive overrides. Consequence: four moderate build-tool advisory entries remain documented for upstream-compatible remediation; no clean audit claim.

## ADR-010 — Supabase source of truth (Accepted)

The new user request explicitly supersedes the no-backend constraint. Chosen: one typed supabase-js client, real Auth, RLS-protected reads and transactional PostgreSQL operations; retain the presentation adapter to preserve current UI. Alternatives: an Express server or client-owned money calculations. New users get zero wallets/empty portfolios, never browser-seeded holdings. Consequences: configuration/schema/network failures show errors without mock fallback; app financial snapshots are in memory only; Auth SDK persists sessions. Historical fixtures/ledger remain test references, not active runtime behavior.

## ADR-011 — Pending creation plus atomic execution (Accepted)

Separate idempotent create RPCs from an idempotent settlement RPC. Creation stores a server quote; execution locks wallet then transaction, rechecks price/fee and cash, writes ledger/holdings/status atomically. Expected failures persist without money changes; unexpected failures roll back. Alternatives: local timer settlement or one opaque all-in-one UI operation. Consequences: processing/history can recover pending IDs and uncertain responses; execution is online-only and never replayed by reconnect. Price changes fail safely rather than charge a new unreviewed quote.

## ADR-012 — Explicit demo credit opt-in (Accepted)

Virtual funding is not a real payment integration. Database demo_enabled is seeded false and checked at both creation/execution; only DB-controlled admins can configure it. An administrator must explicitly designate a demo environment. Production requires replacing client credit RPCs with trusted verified payment webhooks. No test users, passwords, admins or funded holdings are seeded.

## ADR-013 — Cohesive migrations and generated artifacts (Accepted)

Three dependency-ordered SQL migrations cover schema/triggers, security, and operations/views. setup.sql is generated from them plus seed, never a second implementation. Fresh-install conflicts abort rather than delete objects. Types/schema/policy inventory come from actual migrated PostgreSQL. Deployment remains manual because a publishable key does not grant schema administration. Storage/watchlist/notification tables and Realtime are omitted until actual UI needs them.

## ADR-014 — Embedded PostgreSQL validation (Accepted)

This Windows host has no Docker, psql or Supabase CLI. PGlite is an intentional dev-only dependency for real PostgreSQL/RLS/PLpgSQL validation without hosted writes. Minimal Auth identity stubs support isolated two-user tests; SDK Auth contracts use a fake transport. Consequences: local database assertions and installer execution are verified; hosted email/OAuth/JWT/PostgREST and real multi-connection scheduling remain explicit deployment checks.

## ADR-015 — Compatible security patches (Accepted)

Install-time audit exposed existing React Router and cross-spawn advisories beyond the prior four PWA-tool entries. Applied compatible current-major patches through npm update; no blanket fix/forced downgrade. Four moderate upstream PWA build-tool entries remain tracked.
