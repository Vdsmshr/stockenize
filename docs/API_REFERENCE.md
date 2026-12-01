# API and service reference

All money RPCs require an authenticated Supabase session; user identity is derived from auth.uid(). No RPC accepts a wallet balance, final fee, execution price, portfolio ID or ownership ID from the browser. PUBLIC and anon execution is revoked. The publishable key alone cannot invoke them.

| RPC | Parameters | Result | Validation / errors |
| --- | --- | --- | --- |
| quote_purchase | p_symbol text, p_amount numeric | JSON equity_id, unit_price, subtotal, fee, total_amount, quantity | Active equity; whole positive IDR; configured/equity minimum; fee-inclusive cap. AUTH_REQUIRED, EQUITY_UNAVAILABLE, INVALID_AMOUNT, AMOUNT_EXCEEDS_CAP, CONFIGURATION_REQUIRED |
| create_purchase_order | p_symbol, p_amount, p_idempotency_key UUID, optional p_simulate_failure=false | Stored transactions composite row, initially pending; creates matching order | Complete onboarding, own zero-or-funded wallet/portfolio, authoritative quote; replay must match payload. ONBOARDING_REQUIRED, ACCOUNT_NOT_INITIALIZED, IDEMPOTENCY_CONFLICT, quote errors; simulated failure opt-in requires demo enabled |
| create_demo_top_up | p_amount, p_payment_code, p_idempotency_key UUID, optional p_simulate_failure=false | Pending transaction plus top_up_requests row | Explicit demo_enabled, complete onboarding, active payment method, integer minimum Rp10.000 and wallet capacity. DEMO_DISABLED, INVALID_AMOUNT, PAYMENT_METHOD_UNAVAILABLE, WALLET_CAP_EXCEEDED, IDEMPOTENCY_CONFLICT |
| execute_transaction | p_transaction_id UUID | Stored terminal transaction, or same completed/failed row on replay | Own wallet/transaction locks, current quote recheck, cash/cap checks; applies ledger/holdings atomically. TRANSACTION_UNAVAILABLE, ACCOUNT_NOT_INITIALIZED, DEMO_DISABLED; business failures persist failed status without money changes |
| is_admin | none | boolean | DB user_roles lookup for current caller; not user metadata. Policy helper, not role assignment |

Recorded failure_code values: SIMULATED_FAILURE, INSUFFICIENT_BALANCE, QUOTE_CHANGED, EQUITY_UNAVAILABLE, PAYMENT_METHOD_UNAVAILABLE, WALLET_CAP_EXCEEDED. Unexpected SQL errors abort the whole RPC and leave prior pending records unchanged. The frontend maps errors to curated messages; it never renders raw SQL error text. Start a new attempt after a stored failed result; retry an uncertain pending request with the same ID/key.

```ts
const { data, error } = await supabase.rpc('create_purchase_order', {
  p_symbol: 'BBCA', p_amount: 100000,
  p_idempotency_key: requestId,
  p_simulate_failure: false,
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
| profileService.get/update | own userId / DemoProfile → profile+investor / void | Own ID filters plus RLS; approved columns only; name saved before marking onboarding complete |
| marketService.list/settings | none → RuntimeEquity[] / TradingRules | Authenticated market view + ordered synthetic samples; settings validated; no static fallback |
| walletService.get | own userId → wallet row | One IDR wallet; own filter/RLS; read only |
| portfolioService.holdings | own userId → v_portfolio_holdings rows | Security-invoker view; server valuation and acquisition data |
| paymentService.list | none → active payment rows | Authenticated reference data, no gateway contacted |
| orderService.quote/create/execute | symbol+amount / Submission / transaction ID → parsed quote / transaction / transaction | Online-only RPCs; server-controlled values; duplicate UI submits locked |
| transactionService.list | own userId, page=0, status=all, ascending=false → rows+exact count | 20 per page, date+ID stable ordering; status filters pending/completed/failed |
| transactionService.get | transaction UUID → presentation DemoOrder | Own receipt via RLS; resolves related order/equity or top-up/method; missing/unsupported rows produce safe error |

AccountProvider combines independent queries once per refresh, clears stale identities, refreshes after writes and on focus/reconnection, and exposes explicit retry. It does not replay financial calls on reconnection. TransactionScreen alone executes the explicitly submitted pending intent on its processing route; history pending receipts require explicit execution. Browser financial snapshots are in-memory only and timestamped. Session restoration/token refresh is handled by AuthProvider and the SDK.
