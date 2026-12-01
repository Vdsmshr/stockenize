# Roadmap

1. Repository audit/baseline — completed; original uncommitted frontend work preserved.
2. Supabase schema/accounting/security — implemented and isolated-PostgreSQL validated: 16 tables, constraints/indexes/triggers/RLS, zero-start accounts, atomic idempotent settlement.
3. Client/Auth/service integration — implemented; SDK contract tests and public authentication UI checks pass. Successful hosted lifecycle pending schema/configuration.
4. Screens and online state — all reference screens service-integrated; timestamped snapshots, safe errors/retry, no fake fallback/offline queue. Hosted end-to-end acceptance remains next.
5. Documentation/generated artifacts — setup/type/schema/policy generation, nine requested backend docs, synchronized architecture/security/requirements/handoff.
6. Authorized hosted deployment — NEXT: install schema via one approved method, reference seed, Auth Site URL/redirect/SMTP, explicit demo opt-in; run two-account acceptance tests.
7. Broader QA — true multi-connection PostgreSQL concurrency, live PostgREST/JWT isolation, actual email recovery/provider flow, blocked storage/network cases, physical keyboard/safe areas/screen readers/contrast, native installation and full disconnect/update behavior.
8. Future extensions — verified data provider, trusted payment webhooks, private avatar uploads, Realtime or watchlist only when product requirements justify them. Real payments/trading/blockchain/KYC require a separately reviewed security/compliance architecture.

Four moderate upstream PWA-tool advisory entries remain; compatible Router/cross-spawn patches were applied. Do not downgrade major tooling or weaken policies to bypass deployment errors.
