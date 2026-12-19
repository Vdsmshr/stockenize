# Supabase setup

Project URL: `https://pckthfvhwugseptzebwm.supabase.co`. `.env.local` contains the supplied publishable key and is gitignored. `.env.example` contains placeholders. Frontend client construction is centralized in src/lib/supabase.ts, rejects missing/invalid URLs and non-publishable key formats, and reports configuration errors through the login screen. Never put a service-role key, database password or personal access token in a VITE variable.

## Database

Choose SQL Editor (`supabase/setup.sql`) **or** ordered CLI migrations followed by seed.sql. Follow [installation instructions](../supabase/README.md). Before applying a fresh installer, inspect the existing schemas and migration history. The hosted project already had the original schema. After the SQL connector recovered, the approved forward migration was applied and the financial checkpoints matched. See [Final QA](FINAL_QA_REPORT.md) for the recorded migration version and API results.

New registrations initialize profile, investor profile, investor role, zero-IDR wallet and default portfolio in one trigger transaction. Metadata roles/balances/names are ignored. No accounts or holdings are seeded. The new trigger does not backfill Auth users who already exist. Before allowing pre-existing users to sign in, an administrator must review those users and initialize their missing profile/role/investor/wallet/portfolio records using conflict-do-nothing inserts for the **reviewed user IDs**, starting missing wallets at zero. Never copy the former browser demo balance, overwrite existing balances or infer an admin role from metadata.

For an exact targeted backfill template, use [backfill-reviewed-user.sql](../supabase/backfill-reviewed-user.sql). Replace its placeholder with one reviewed existing Auth UUID, inspect it, then run as SQL administrator. The unedited placeholder deliberately fails. This optional script is never automatically included in setup/migrations/seeds and never overwrites an existing balance or role.

## Auth Dashboard configuration

- Enable Email/password sign-in; keep Confirm email enabled. The read-only hosted settings probe reported email enabled and signup allowed, but email delivery/confirmation was not exercised.
- Site URL: your deployed HTTPS frontend origin. For local development use http://localhost:5173.
- Redirect allowlist: exact origins + `/auth/callback` and `/update-password`. Development URLs: http://localhost:5173/auth/callback and http://localhost:5173/update-password; production preview equivalents on port4173 if needed. Add 127.0.0.1 variants if using that hostname. Avoid wildcard production redirects.
- Configure SMTP/email templates, password policy and rate limits. Signup emails return to /auth/callback; reset emails return to /update-password. The SDK uses PKCE, so request and link should be opened in the same browser with its verifier storage intact. Expired/used/cross-browser links need a new request.
- Passwords are handled only by Supabase Auth; no password table exists. App validation minimum is eight characters; stronger dashboard policy may apply.

## Google OAuth

Hosted settings report Google disabled. The integration uses `signInWithOAuth`, but the button is hidden by default. To enable: configure a Google OAuth client, Supabase's project callback URL in Google's authorized redirect URIs, and app callback URLs in Supabase; enable the Google provider and set its client credentials **only in the provider dashboard**. Then set VITE_ENABLE_GOOGLE_AUTH=true and rebuild. Verify OAuth end to end before claiming it works. The sign-in form offers email and the configured OAuth provider.

## Demo environment

Seed sets demo_enabled=false. An administrator must explicitly set it true for a simulated-only environment. Transactions remain virtual even though authentication and persistence are real. Turning it off blocks top-up creation and execution; no future real-money deployment may expose these credit RPCs without replacing them with verified gateway-webhook crediting. Initial trading rules are a 0.5% fee (50 bps), Rp10.000 minimum, Rp100.000.000 wallet cap and one token/share. Database values are authoritative.

## Storage and Realtime

No current screen uploads an avatar or identity document, so no unused bucket or Storage policy is created. The UI uses the existing brand logo and text/monogram fallbacks. Future uploads require private user-specific paths, MIME/size limits and ownership policies before implementation; never use a public KYC bucket. Realtime is not enabled: explicit refresh after mutations, focus/online reads and manual retry are sufficient. Financial mutations are never replayed on reconnection.

## Troubleshooting

- Missing configuration: verify .env.local/deployment variables, restart Vite/rebuild; use only a publishable key.
- Account unavailable / API missing: install schema and seed, check trigger and profile initialization. No fake account data is shown.
- Email not confirmed: follow the verification email, check redirect allowlist/SMTP; request a new recovery email when a link expires.
- Funding disabled: check the explicit demo_enabled setting, not frontend flags.
- Permission denied: inspect RLS/grants with a real investor JWT; the public key alone cannot read private tables. Do not weaken policies to fix an incorrect client query.
- Network failure/offline: app shell may load from cache, but account queries/mutations require connectivity. Retained in-memory data is timestamped/stale; no service-worker financial response cache exists.

HTTP404/PGRST205 means the table was not found in the exposed Data API schema cache; it does not by itself prove that no SQL objects exist. Inspect existing public objects and API/schema-cache configuration before installing. If already installed, check exposed schemas and reload the PostgREST schema cache rather than rerun conflicting fresh-install statements.
