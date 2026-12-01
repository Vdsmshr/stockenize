# Requirements

The Supabase integration request supersedes frontend-only/local-ledger requirements. Status describes source/local verification; hosted acceptance is explicitly separate because schema administration is unavailable and the required hosted tables are unavailable through the Data API.

| ID | Requirement / acceptance | Current status |
| --- | --- | --- |
| FR-001 | Email registration/login/confirmation/recovery/update, session restoration/refresh/logout; credentials exclusively Supabase Auth | Implemented; SDK-contract/public UI tested; successful hosted lifecycle unverified |
| FR-002 | Persist investor display name/type/risk, resume incomplete onboarding; ignore metadata privileges | Implemented; trigger/RLS tested locally |
| FR-003 | Market, sectors, prices/history fetched from DB; search/filter/sort/empty; dynamic ticker detail | Integrated; compile checked, hosted database pending |
| FR-004 | Server-authoritative quote, pending order, review and atomic buy settlement; fees/minimum/cash/idempotency/ownership enforced | Implemented; PostgreSQL calculations/failure/rollback/replay tested |
| FR-005 | Zero-start wallet; explicit-demo-only funding, payment choices, unique reference/ledger; return original purchase | Implemented; SQL disabled/success/failure/cap/replay tests pass; hosted flow unverified |
| FR-006 | Own portfolio/current-price values/gains and transaction history with sorting/filtering/pagination/detail | Integrated; RLS/accounting SQL tested; hosted UI flow unverified |
| FR-007 | No direct wallet/holding/ledger/role edits; anonymous/private ownership isolation; DB-admin market rules | Implemented; two-identity/anonymous/admin SQL tests pass |
| FR-008 | Versioned ordered migrations, safe seed, synchronized consolidated installer and schema-derived types/docs | Implemented; both install paths executed in isolated PostgreSQL |
| NFR-001 | Preserve stack/strict typing, lint/tests/build; only justified SDK/test dependencies | Passing current validation; exact results in TESTING |
| NFR-002 | Preserve theme/mobile/PWA/accessibility patterns, loading/errors/retry; no raw SQL errors or fake fallback | Implemented; public login responsive/dialog checks pass; broader device audit remains |
| NFR-003 | Shell-only offline cache; financial APIs network-only, mutations blocked/no replay; identity-scoped snapshots cleared on logout | Implemented; service/route tests, source cache inspection; full device disconnect check remains |
| NFR-004 | Least privilege functions/views, no client secrets; real-money credits require future verified webhooks | Implemented schema; security/deployment boundaries documented |
| NFR-005 | Hosted installation, Auth redirect/SMTP/provider configuration and full two-user end-to-end deployment test | Pending authorized administrator setup; cannot deploy with public key |

Original visual requirements still apply. No real payment, trading, custody, blockchain or KYC requirement is introduced. Prototype Reset Demo Data is removed because persistent financial records cannot be directly reset from the client.
