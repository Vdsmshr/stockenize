# Architecture

On Vercel, the allocation function uses Sepolia only. It verifies Supabase identity, consumes a one-time wallet challenge through PostgreSQL, and submits from the funded issuer. Finalized ERC-1155 mint verification drives the idempotent database settlement. See [test-chain settlement](BLOCKCHAIN.md).

The Vite SPA communicates directly with Supabase through one publishable-key client (src/lib/supabase.ts). React Router, existing UI components, Framer Motion and the mobile shell are retained. An optional same-origin Vercel Function verifies test-chain orders and issues allocations. The application retains Supabase as its backend.

```mermaid
flowchart TD
  Browser[Existing routed React UI] --> Auth[AuthProvider / SDK session]
  Browser --> Account[AccountProvider / timestamped memory snapshot]
  Account --> Services[Typed services]
  Auth --> GoTrue[Supabase Auth]
  Services --> API[Supabase Data API / verified JWT]
  API --> RLS[Owner policies / restricted grants / invoker views]
  API --> RPC[Authorized transactional RPCs]
  RPC --> Wallet[Wallet lock / balance / append-only ledger]
  RPC --> Investments[Orders / holdings / transactions]
  GoTrue --> Trigger[New-user initialization trigger]
  Trigger --> Zero[Investor role / zero wallet / empty portfolio]
```

AuthProvider subscribes synchronously to SDK auth events, restores sessions and exposes loading/recovery/error state. The SDK owns persistent Auth tokens/PKCE/refresh; credentials are never written to an application password store. ProtectedRoute uses the tested routeAccess helper to wait for authentication/account data, surface database errors and require onboarding. /auth/callback and /update-password remain public recovery handlers. Google is gated pending external configuration.

AccountProvider retains its historical DemoContext.tsx filename and useDemo presentation adapter to avoid rewriting working screens. Its data comes exclusively from profile, wallet, holdings, market, payment, settings and transaction services. It filters by authenticated user and RLS independently enforces ownership. Identity/generation guards reject late responses after logout/account changes. Private snapshots are memory-only and cleared on logout. Old prototype localStorage is discarded; static seeds/ledger code remain historical test fixtures and are not imported by active screens.

The profile service uses the existing owner-scoped tables for single-table writes, including display-name-only edits and onboarding with current preferences. An edit spanning both tables uses the atomic profile RPC.

Services issue independent reads in parallel, use common error mapping and refresh account state after writes. Activity has 20-record pages/status/date sorting; receipt routes fetch their requested stored ID, including records beyond the dashboard's recent page. Market data/views and history samples come from PostgreSQL; display values derive from the same prices/holdings snapshot. Inactive equities remain available for valuation of existing positions while market discovery filters active listings. Current quotes come from quote_purchase and final execution revalidates.

Purchase/funding creation persists pending requests with an idempotency key. The processing route reads stored state. The investor explicitly executes a simulation or confirms a test-wallet allocation while online. A completed database result determines success. Expected failure is a stored outcome; unexpected errors roll back all financial mutations and can leave the creation pending for explicit retry. UI locks suppress duplicate clicks; SQL locks/uniqueness/idempotency provide the cross-session guarantee. Opaque intent keys may survive an uncertain response in sessionStorage; they are not an offline replay queue and are removed after acknowledgment/logout.

The database has 17 public RLS-enabled tables and five security-invoker views. The blockchain RPCs that reserve and finalize cash are restricted to the server service role. New-user triggers ignore role/balance metadata. Sensitive writes are SECURITY DEFINER with empty search_path, qualified objects, auth.uid ownership and restricted execution grants. Profile preferences have column-scoped direct updates; wallets/holdings/transactions/ledger are not client-editable. Administrative market writes use database-controlled user_roles, not frontend guards.

PWA caching includes shell/assets/fonts only. Auth and financial APIs always use the network. Offline status disables money operations; retained memory snapshots are timestamped/stale. Reconnect/focus can refresh reads, never replay mutations. Realtime and Storage are omitted because current flows do not need them. Deployment/hosted verification is separate from source integration; See [test-chain settlement](BLOCKCHAIN.md) and [hosted status](FINAL_QA_REPORT.md).

AccountProvider coalesces overlapping reads and retains the current snapshot during refresh. Focus, visibility and reconnect trigger reads and visible online sessions poll every 30 seconds with failure backoff. Successful mutations refresh after in-flight reads. Snapshot and errors remain scoped to the active identity. Pending chain receipts check canonical settlement while the receipt remains open. Wallet authorization and submission stay explicit.
