# Deployment

Use the repository root and the Vite preset on Vercel. Select a supported Node 22 or 24 runtime. Install with `npm ci`, build with `npm run build`, and publish `dist`. The included SPA rewrite preserves the API function and static assets. The base simulation can also be hosted on a static HTTPS host.

1. Inspect the Stockenize Supabase project and migration history. Apply the generated fresh installer or ordered CLI migrations on a reviewed fresh database. Apply only the missing forward migration on an existing installation after checking its history and taking a backup. See [Supabase setup](SUPABASE_SETUP.md).
2. Set the Vercel Preview variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Enable `VITE_ENABLE_GOOGLE_AUTH` only after provider configuration and verification.
3. Set Site URL and exact callback and password-update URLs for the intended HTTPS origin in Supabase Auth. Set up SMTP and email confirmation.
4. For test-chain settlement, deploy to Sepolia and configure the server-only variables and scheduler in [Sepolia setup](SEPOLIA_SETUP.md). Enable the database feature flag only once the deployed function, contract and RPC work together. Keep demo funding opt-in.
5. Run `npm ci`, `npm test`, `npm run test:db`, `npm run db:check`, `npm run test:chain`, `npm run lint`, `npm run build`, and `npm run test:browser`. On a connected Vercel account use `npx vercel` for a Preview deployment and `npx vercel inspect <preview-url>` to verify its status. [Vercel Node.js runtime](https://vercel.com/docs/functions/runtimes/node-js)
6. Smoke test direct links, sign-in and password callbacks, two independent accounts, onboarding, virtual top-up/purchase/ledger/history, an insufficient-funds case, explicit retry, logout and offline read recovery. For chain mode test signature rejection, a pending purchase after refresh, a confirmed allocation and its explorer link. Verify installation and prompt-based updates on physical devices.

The approved forward migration is installed in the hosted Stockenize project. The two-account browser walkthrough passed against hosted Auth and PostgREST using the production build served locally. Vercel Preview, deployment callbacks, email delivery and Sepolia remain open. See [Final QA](FINAL_QA_REPORT.md).

## Preview rollout for the refinement

Apply the two December 20 profile migrations to an authorized Supabase project with Storage after checking history and verifying a backup. Verify the avatar bucket and owner policy, then allowlist the actual preview URLs for `/auth/callback`, `/update-password`, and `/update-password?recovery=1`. Configure SMTP and test delivery with a dedicated mailbox. Combined profile edits require the profile RPC. Name-only edits and onboarding with the current profile use the base Data API.

For a new environment apply `20261220000300_issuer_settlement.sql` in migration order. Stockenize's existing hosted database already has the issuer settlement migration. Vercel accepts Ethereum Sepolia only. Keep the Vercel server variables in Preview scope and complete [Sepolia setup](SEPOLIA_SETUP.md) before enabling chain purchases.
