# Database migrations

Three cohesive migrations replace the proposed fourteen-file layout while preserving dependency order:

1. `20261201000100_schema.sql`: private helper schema, enums, 16 tables, constraints/indexes, update triggers and Auth-user initialization. RLS enabled and grants revoked before commit.
2. `20261201000200_security.sql`: database-controlled admin helper, owner/read/admin policies and restricted column grants.
3. `20261201000300_operations.sql`: private auth/demo checks, quote/create/execute RPCs, security-invoker views and explicit function/view grants.
4. `seed.sql`: reference sectors, companies, four equities, labeled synthetic chart points, mock payment methods and non-sensitive settings. It is a separate CLI seed step and included in the consolidated installer.

`npm run db:bundle` concatenates migrations in lexical timestamp order and seed into a single BEGIN/COMMIT `supabase/setup.sql`. `npm run db:check` fails if it is stale; tests execute both migration and consolidated installation paths. Never hand-edit setup.sql. `npm run db:types` and `npm run db:docs` introspect the migrated local PostgreSQL schema to produce database types/schema/policy inventory. The type generator checks the expected RPC set; update its typed RPC contract whenever a function signature changes.

Future changes use a new forward migration and a new timestamp; do not rewrite a migration already applied to a deployed project. Review constraints/policies/backfill implications, test fresh install and upgrade on disposable databases, regenerate artifacts and commit the SQL with code/docs. A hosted installation has not yet occurred in this repository's validation record.

Deployment alternatives are in [supabase/README](../supabase/README.md). CLI push needs authenticated administrator credentials; a publishable key cannot do it. Dashboard setup does not populate CLI migration history. If switching methods, inspect and reconcile migration history manually before any push rather than re-running CREATE statements.

No migration drops a schema, truncates or unconditionally drops a table. Fresh-install name conflicts abort; report them and design a reviewed migration. Before changes to a populated database, create backups and verify restore procedures. Rollback is not “reset hosted”: use a reviewed forward corrective migration or restore a tested backup. Financial ledger/transaction records must not be casually deleted or overwritten. All destructive resets are limited to confirmed disposable local databases.

The embedded test database has auth schema stubs, real PostgreSQL RLS and PLpgSQL; it does not verify hosted PostgREST/Auth deployment. SQL assertions are not pgTAP output, so run npm run test:db or psql ON_ERROR_STOP on disposable local infrastructure. A full Supabase CLI stack, hosted migration push and real multi-session concurrency check remain deployment validation tasks.
