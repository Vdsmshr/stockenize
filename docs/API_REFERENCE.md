# API and service reference

Browser money RPCs derive user identity from auth.uid(). The test-chain settlement function takes identity from a verified Supabase access token and invokes service-role RPCs. No RPC accepts a wallet balance, final fee, execution price, portfolio ID or ownership ID from the browser. PUBLIC and anon execution is revoked. The publishable key alone cannot invoke them.

| RPC | Parameters | Result | Validation / errors |
| --- | --- | --- | --- |
| quote_purchase | p_symbol text, p_amount numeric | JSON equity_id, unit_price, subtotal, fee, total_amount, quantity | Active equity; whole positive IDR; configured/equity minimum; fee-inclusive cap. AUTH_REQUIRED, EQUITY_UNAVAILABLE, INVALID_AMOUNT, AMOUNT_EXCEEDS_CAP, CONFIGURATION_REQUIRED |
| create_purchase_order | p_symbol, p_amount, p_idempotency_key UUID, optional p_simulate_failure=false | Stored transactions composite row, initially pending; creates matching order | Complete onboarding, own zero-or-funded wallet/portfolio, authoritative quote; replay must match payload. ONBOARDING_REQUIRED, ACCOUNT_NOT_INITIALIZED, IDEMPOTENCY_CONFLICT, quote errors; simulated failure opt-in requires demo enabled |
| create_demo_top_up | p_amount, p_payment_code, p_idempotency_key UUID, optional p_simulate_failure=false | Pending transaction plus top_up_requests row | Explicit demo_enabled, complete onboarding, active payment method, integer minimum Rp10.000 and wallet capacity. DEMO_DISABLED, INVALID_AMOUNT, PAYMENT_METHOD_UNAVAILABLE, WALLET_CAP_EXCEEDED, IDEMPOTENCY_CONFLICT |
| create_reviewed_purchase_order | Purchase fields plus p_price and p_fee | Stored transaction | Checks that price and fee match the authoritative stored order. A changed quote aborts creation. |
| reserve_blockchain_purchase | p_user_id, p_transaction_id, p_chain_id, p_contract, p_wallet, p_deadline | Processing or stored terminal transaction | Service role only. Locks and verifies the purchase and creates one cash reservation. |
| create_blockchain_challenge | p_user_id, p_transaction_id | JSON nonce and expiry | Service role only. Issues a short-lived challenge for the owner's open purchase. |
| reserve_issuer_purchase | p_user_id, p_transaction_id, p_chain_id, p_contract, p_wallet, p_deadline, p_nonce, p_expires | Processing or terminal transaction | Service role only. Consumes the challenge and reserves IDR in one database transaction. |
| claim_blockchain_issuer | p_chain_id, p_issuer | Lease UUID or null | Service role only. Serializes broadcasts for one issuer and chain. |
| record_issuer_submission | p_user_id, p_transaction_id, p_hash, p_issuer, p_lease | Void | Service role only. Stores the accepted broadcast hash and shortens its lease to a five-second cooldown. |
| claim_blockchain_reconciliation | p_chain_id, p_contract | Up to five reserved allocations | Service role only. Claims due reconciliation work with skip-locked rows. |
| finish_blockchain_purchase | p_user_id, p_transaction_id, optional p_tx_hash and p_block_number | Completed or expired failed transaction | Service role only. Called after canonical event and receipt verification or expiry verification. |
| execute_transaction | p_transaction_id UUID | Stored terminal transaction, or same completed/failed row on replay | Own wallet/transaction locks, current quote recheck, cash/cap checks; applies ledger/holdings atomically. TRANSACTION_UNAVAILABLE, ACCOUNT_NOT_INITIALIZED, DEMO_DISABLED; business failures persist failed status without money changes |
| is_admin | none | boolean | DB user_roles lookup for current caller; not user metadata. Policy helper, not role assignment |

Recorded failure_code values: SIMULATED_FAILURE, INSUFFICIENT_BALANCE, QUOTE_CHANGED, EQUITY_UNAVAILABLE, PAYMENT_METHOD_UNAVAILABLE, WALLET_CAP_EXCEEDED. Unexpected SQL errors abort the whole RPC and leave prior pending records unchanged. The frontend maps errors to curated messages; it never renders raw SQL error text. Start a new attempt after a stored failed result; retry an uncertain pending request with the same ID/key.

```ts
const { data, error } = await supabase.rpc('create_reviewed_purchase_order', {
  p_symbol: 'BBCA', p_amount: 100000,
  p_idempotency_key: requestId,
  p_simulate_failure: false, p_price: displayedPrice, p_fee: displayedFee,
}).single()
// Only after creation is acknowledged, execute using data.id.
// A completed result is required before showing purchase success.
```

Composite-returning RPCs are represented as row resources by PostgREST. The services explicitly call `.single()` and the generated transport types model row arrays before that transformation. Scalar JSON quote/boolean helper responses remain scalar. This behavior is covered by an actual supabase-js client with an intercepted HTTP transport, including Accept-header and payload assertions. References: [PostgREST resource representation](https://docs.postgrest.org/en/v12/references/api/resource_representation.html), [Supabase single](https://supabase.com/docs/reference/javascript/single).

## Frontend service contracts

Queries live outside screen components. src/lib/supabase.ts exposes the one typed client; database.types.ts is generated from migrated PostgreSQL. `check` rejects error/no-data responses, `friendlyError` maps stable error codes, and `requireOnline` prevents offline requests. An empty list is a real empty state, not a cue to load fixtures.

| Service / functions | Inputs → return | Permissions / behavior |
| --- | --- | --- |
| authService.login/register | email, password → SDK Auth result | Supabase Auth only; registration can return no session pending email confirmation; no metadata roles or locally persisted passwords |
| authService.resetPassword/updatePassword | email / new password → void | SDK recovery email with fixed application redirect; update requires valid session |
| authService.google/logout | none → SDK OAuth result / void | Google gated by explicit VITE flag/provider setup; local-session logout through SDK and clear opaque request keys |
| profileService.get/update | own userId / own userId, profile changes, current DemoProfile → profile+investor / void | Own ID filters plus RLS. Single-table updates return the affected row ID. Changes spanning both profile tables use the atomic RPC. |
| marketService.list/settings | none → RuntimeEquity[] / TradingRules | Authenticated market view + ordered synthetic samples; settings validated; no static fallback |
| walletService.get | own userId → wallet row | One IDR wallet; own filter/RLS; read only |
| portfolioService.holdings | own userId → v_portfolio_holdings rows | Security-invoker view; server valuation and acquisition data |
| paymentService.list | none → active payment rows | Authenticated reference data, no gateway contacted |
| orderService.quote/create/execute | symbol+amount / Submission / transaction ID → parsed quote / transaction / transaction | Online-only RPCs; server-controlled values; duplicate UI submits locked |
| transactionService.list | own userId, page=0, status=all, ascending=false → rows+exact count | 20 per page, date+ID stable ordering; status filters pending/completed/failed |
| transactionService.get | transaction UUID → presentation DemoOrder | Own receipt via RLS; resolves related order/equity or top-up/method; missing/unsupported rows produce safe error |

AccountProvider combines independent queries once per refresh, clears stale identities, refreshes after writes and on focus/reconnection, and exposes explicit retry. It does not replay financial calls on reconnection. TransactionScreen reads on mount. Purchase submission requires an explicit online action. Same-origin `POST /api/allocation` accepts authenticated `details`, `challenge`, `reserve`, `reconcile`, `sync` and `balances` actions. `reserve` verifies the signed nonce, reserves cash and submits on behalf of the user. `reconcile` checks an owned order, `sync` checks the current reserved purchase and `balances` reads finalized ERC-1155 balances. A scheduler can call `GET /api/allocation` with the server-side `CRON_SECRET` bearer credential to reconcile bounded batches. Its responses use Cache-Control no-store. Browser financial snapshots are in-memory only and timestamped. Session restoration/token refresh is handled by AuthProvider and the SDK.

## Profile and tutorial

`update_investor_profile(p_name text, p_investor_type text, p_risk_tolerance text, p_onboarding_completed boolean)` returns void. It updates only the calling account’s profile and investor preferences in one transaction, using invoker privileges and existing RLS. Completing onboarding through the RPC is monotonic.

A name-only edit updates `profiles.full_name`. Preference-only changes and continuing without personalization update `investor_profiles`. These flows work when the base Data API is available and the profile RPC is missing. Auth signup uses its separate endpoint.

The tutorial uses the owner’s `investor_profiles.tutorial_completed_at` column. The private `profile-avatars` Storage bucket accepts an object at `<auth.uid()>/avatar` and supports owner-only reads, replacements and deletes.
