# Row-level security and grants

Test-chain allocations are owner-readable in `public.blockchain_allocations`. Wallet and test-chain balance views run with invoker privileges. Signed-in investors and browser administrators have no direct write grant on allocations or execution grant on the test-chain reserve and finish RPCs. The wallet-ownership table lives in the private schema.

Every exposed application table enables RLS. Anonymous sessions have no table/view/RPC access: the existing market routes require authentication. Supabase Auth endpoints still accept registration/login using the public key. RLS evaluates the verified session's auth.uid(), never a frontend user ID or metadata role.

| Table | Anonymous | Authenticated investor | Database-controlled admin |
| --- | --- | --- | --- |
| profiles | None | Read own; update full_name/avatar_url/phone_number only | Read all; personal writes still own only |
| investor_profiles | None | Read own; update preferences/budget/completion only | Read all; personal writes still own only |
| user_roles | None | Read own; no writes | Read all; no browser writes |
| sectors | None | Read | Read, insert, update |
| companies | None | Read | Read, insert, update |
| equities | None | Read | Read, insert, update |
| equity_price_history | None | Read | Read, insert, update |
| payment_methods | None | Read | Read, insert, update |
| app_settings | None | Read non-sensitive settings | Read, insert, update |
| wallets | None | Read own; no direct writes | Read all; no direct writes |
| portfolios | None | Read own; no direct writes | Read all; no direct writes |
| holdings | None | Read through owned portfolio; no direct writes | Read all; no direct writes |
| transactions | None | Read own; no direct writes | Read all; no direct writes |
| orders | None | Read own; no direct writes | Read all; no direct writes |
| top_up_requests | None | Read own; no direct writes | Read all; no direct writes |
| wallet_ledger | None | Read through owned wallet; append-only via settlement | Read all; no direct writes |

Policies combine with SQL grants: column-scoped profile writes cannot change ownership, IDs or role. No client can insert a wallet/holding/order/ledger row, change prices as an investor, mutate settled transactions or assign roles. Portfolio/financial creation occurs only in trusted functions. Deletion is not granted. `is_admin()` is a SECURITY DEFINER lookup in user_roles to avoid recursive role-table RLS; it has an empty search_path and ignores JWT user metadata. Admin assignments require trusted SQL administration (review the intended Auth user first); there is no self-promotion endpoint or seeded admin.

`quote_purchase` is SECURITY INVOKER. The three mutating RPCs are SECURITY DEFINER because ordinary users cannot write financial tables; they explicitly derive/check auth.uid(), own wallet and transaction, validate input, lock records and use fully qualified objects with search_path=''. `private.require_demo` is not client-executable. Public/anonymous RPC execution is revoked; only authenticated gets intended public helpers/RPCs. Private schema CREATE is not granted. Schema public CREATE is revoked from browser roles.

All three views use security_invoker=true (PostgreSQL15+). Their underlying grants/policies still apply; no owner-bypassing view exposes private portfolios. Service-role credentials remain server-only and must not enter this app. Database owners/privileged service roles are outside investor RLS protections and must be managed operationally.

The exact generated policy expressions are in [Policy inventory](DATABASE_POLICY_INVENTORY.md). SQL tests exercised two independent identities, anonymous denials, own profile writes, blocked investor market/role/wallet/holding writes, DB-assigned admin market rights, blocked browser-admin wallet edits and cross-user receipt/settlement isolation. The embedded auth.uid() stub models identity for tests; JWT signature validation and hosted Data API grants must still be checked after deployment.
