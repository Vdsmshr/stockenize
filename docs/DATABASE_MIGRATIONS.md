# Database migrations

Migrations run in filename order.

1. `20261201000100_schema.sql`: private helper schema, enums, 16 tables, constraints/indexes, update triggers and Auth-user initialization. RLS enabled and grants revoked before commit.
2. `20261201000200_security.sql`: database-controlled admin helper, owner/read/admin policies and restricted column grants.
3. `20261201000300_operations.sql`: private auth/demo checks, quote/create/execute RPCs, security-invoker views and explicit function/view grants.
4. `20261219000100_blockchain.sql` adds educational allocations, reviewed quote checks, a reservation-aware wallet view and service-only settlement RPCs. Existing transactions retain simulation mode.
5. `seed.sql`: reference sectors, companies, four equities, labeled synthetic chart points, mock payment methods and non-sensitive settings. It is a separate CLI seed step and included in the consolidated installer.

`npm run db:bundle` concatenates migrations in lexical timestamp order and seed into a single BEGIN/COMMIT `supabase/setup.sql`. `npm run db:check` fails if it is stale; tests execute both migration and consolidated installation paths. Never hand-edit setup.sql. `npm run db:types` and `npm run db:docs` introspect the migrated local PostgreSQL schema to produce database types/schema/policy inventory. The type generator checks the expected RPC set; update its typed RPC contract whenever a function signature changes.

Future changes use a new forward migration and a new timestamp; do not rewrite a migration already applied to a deployed project. Review constraints/policies/backfill implications, test fresh install and upgrade on disposable databases, regenerate artifacts and commit the SQL with code/docs. This revision verified fresh installation locally and applied only migration `20261219000100_blockchain.sql` to the existing hosted project. The connector recorded it as version `20261219145114`. Review the pre-existing SQL Editor history before enabling CLI push.

Deployment alternatives are in [supabase/README](../supabase/README.md). CLI push needs authenticated administrator credentials; a publishable key cannot do it. Dashboard setup does not populate CLI migration history. If switching methods, inspect and reconcile migration history manually before any push rather than re-running CREATE statements.

No migration drops a schema, truncates or unconditionally drops a table. Fresh-install name conflicts abort; report them and design a reviewed migration. Before changes to a populated database, create backups and verify restore procedures. Rollback is not “reset hosted”: use a reviewed forward corrective migration or restore a tested backup. Financial ledger/transaction records must not be casually deleted or overwritten. All destructive resets are limited to confirmed disposable local databases.

The embedded test database has auth schema stubs, real PostgreSQL RLS and PLpgSQL; it does not verify hosted PostgREST/Auth deployment. SQL assertions are not pgTAP output, so run npm run test:db or psql ON_ERROR_STOP on disposable local infrastructure. A full Supabase CLI stack, hosted migration push and real multi-session concurrency check remain deployment validation tasks.

- `20261220000100_profile_avatars.sql` creates the private Storage bucket and one authenticated owner-path policy. Supabase Storage must be initialized before applying it.
- `20261220000200_profile_preferences.sql` adds `tutorial_completed_at` and the authenticated invoker RPC for atomic profile updates. Existing investor profiles keep their previous preferences.

- `20261220000300_issuer_settlement.sql` adds durable broadcast tracking, issuer leases, one-time ownership challenges and scheduler claims. Existing confirmed receipts and reservations remain intact.

For an existing preview database, apply only these pending forward migrations in order after checking migration history and taking a backup. The PGlite harness supplies the Storage schema shape for policy tests. Hosted Storage itself requires separate validation.
