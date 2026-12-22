# Requirements

The Supabase integration request supersedes frontend-only/local-ledger requirements. The current results separate local verification, browser acceptance against hosted Supabase, and deployment-specific checks.

| ID | Requirement / acceptance | Current status |
| --- | --- | --- |
| FR-001 | Email registration/login/confirmation/recovery/update, session restoration/refresh/logout; credentials exclusively Supabase Auth | Hosted sign-in, session restoration, password change and logout passed with two confirmed users. Public email delivery remains open |
| FR-002 | Persist optional display name and investor preferences, support continuing with defaults, resume incomplete onboarding and ignore metadata privileges | Both hosted QA accounts completed earlier onboarding. Trigger and RLS tests cover account initialization and isolation. |
| FR-003 | Market, sectors, prices/history fetched from DB; search/filter/sort/empty; dynamic ticker detail | Live BBCA search and details verified in browser |
| FR-004 | Server-authoritative quote, pending order, review and atomic buy settlement; fees/minimum/cash/idempotency/ownership enforced | Hosted quote, no-debit failure, pending reload and duplicate submission passed. One debit recorded |
| FR-005 | Zero-start wallet; explicit-demo-only funding, payment choices, unique reference/ledger; return original purchase | Both QA wallets started at zero. The first received one hosted Rp 200.000 demo credit and returned to purchase |
| FR-006 | Own portfolio/current-price values/gains and transaction history with sorting/filtering/pagination/detail | Hosted BBCA holding, completed activity filter and stored receipt verified |
| FR-007 | No direct wallet/holding/ledger/role edits; anonymous/private ownership isolation; DB-admin market rules | Two-identity, anonymous and admin SQL tests passed. The second hosted account could not read the first account's receipt |
| FR-008 | Versioned ordered migrations, safe seed, synchronized consolidated installer and schema-derived types/docs | Implemented; both install paths executed in isolated PostgreSQL |
| NFR-001 | Preserve stack/strict typing, lint/tests/build; only justified SDK/test dependencies | Passing current validation; exact results in TESTING |
| NFR-002 | Preserve theme/mobile/PWA/accessibility patterns, loading/errors/retry; no raw SQL errors or fake fallback | Implemented; public login responsive/dialog checks pass; broader device audit remains |
| NFR-003 | Shell-only offline cache; financial APIs network-only, mutations blocked/no replay; identity-scoped snapshots cleared on logout | Implemented; service/route tests, source cache inspection; full device disconnect check remains |
| NFR-004 | Least privilege functions/views, no client secrets; real-money credits require future verified webhooks | Implemented schema; security/deployment boundaries documented |
| NFR-005 | Hosted installation, Auth redirect/SMTP/provider configuration and full two-user end-to-end deployment test | Approved hosted migration and two-user browser walkthrough passed from local production preview. Vercel, deployment callbacks and SMTP remain open |

The supplied purple palette, logo and Stitch references define visual acceptance. Public ERC-1155 issuance operates exclusively on Sepolia with issuer-paid test gas. Local development and automated testing can use Hardhat. See [test-chain requirements](BLOCKCHAIN.md) and [verification](FINAL_QA_REPORT.md). Real payments, trading, custody, mainnet and KYC remain excluded. Prototype Reset Demo Data is removed because persistent financial records cannot be directly reset from the client.

The refinement adds a local first-launch introduction, account-scoped Home tutorial, persistent photo and atomic preference editing, authenticated background refresh, official supplied issuer logos, and independent browser-wallet management. See [Testing](TESTING.md) for the latest verification scope and [Deployment](DEPLOYMENT.md) for the pending hosted checks.
