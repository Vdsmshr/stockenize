# Database installation

The configured hosted project is `pckthfvhwugseptzebwm`. Its original schema already existed before this revision. An authorized forward-only upgrade installed the educational allocation schema. The browser uses its public client key. See [Final QA](../docs/FINAL_QA_REPORT.md) for migration history and live probe results.

Choose **one** installation method on a reviewed fresh Supabase project. Check existing objects first: migrations use plain CREATE and stop on name conflicts rather than deleting data. Back up existing databases and resolve conflicts in a new forward migration. Never reset the hosted project.

## Method 1: Dashboard SQL Editor

1. In the intended project's SQL Editor, review and run `supabase/setup.sql` once as the project database administrator. It is a single transactional fresh install, generated from the four ordered migrations plus seed.sql.
2. Do not then run the same migrations separately. SQL Editor installation does not populate Supabase CLI migration history; reconcile history deliberately before adopting CLI deployment later.
3. Verify the 17 public tables, five security-invoker views, RPC grants and user initialization trigger in the dashboard. Create an account through the app, confirm its email, and verify a zero wallet and empty portfolio.
4. For this **simulated environment only**, explicitly opt in to funding:

```sql
update public.app_settings set value='true'::jsonb where key='demo_enabled';
```

Never enable this setting for real-money accounts. Both top-up creation and completion enforce it. A future real gateway must credit only after trusted server-side webhook verification.

## Method 2: Supabase CLI

Install/use the official Supabase CLI, sign in locally (never commit access tokens), review the project ref, and run:

```sh
npx supabase link --project-ref pckthfvhwugseptzebwm
npx supabase db push --dry-run
npx supabase db push
```

These commands require a working database administrator connection. Review the dry-run before deployment. `db push` applies migrations; run **seed.sql once separately** in SQL Editor for hosted reference data (or use an explicitly reviewed CLI seed option). Do not run setup.sql after migration deployment.

Order: `20261201000100_schema.sql` → `20261201000200_security.sql` → `20261201000300_operations.sql` → `20261219000100_blockchain.sql` → `seed.sql`. No optional extensions are needed: gen_random_uuid is built into supported PostgreSQL. Seed reruns use conflict-do-nothing and never overwrite user cash/holdings, existing prices or environment settings.

For a **confirmed disposable local** CLI database only, `npx supabase start` then `npx supabase db reset --local` applies migrations/seeds. Never pass hosted credentials or use reset against a remote database. The supplied SQL assertion files can be run with psql ON_ERROR_STOP against that disposable local database; they are PostgreSQL assertion scripts, not pgTAP plans. Do not claim `supabase test db` support without a pgTAP adapter.

## Local validation without Docker

```sh
npm run db:bundle
npm run db:check
npm run db:types
npm run db:docs
npm run test:db
```

PGlite runs real PostgreSQL in isolated in-memory WASM databases with minimal auth.users/auth.uid/role test stubs. It does not emulate the GoTrue email service, PostgREST, Storage, or real multi-connection scheduling. SQL tests include two independent identities, policy/grant enforcement, initial role/wallet, idempotency, queued competing requests, failure and injected rollback. The consolidated installer is also executed as a separate fresh database.

Required Auth URL/provider settings and frontend deployment are in [Supabase setup](../docs/SUPABASE_SETUP.md). Schema, ERD, policies, API and business rules live in docs/. No real users/passwords/admins are seeded. Existing Auth users created before installing the trigger need a reviewed account backfill; see SUPABASE_SETUP.md.
