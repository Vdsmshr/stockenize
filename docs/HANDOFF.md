# Development handoff

Stockenize uses the supplied purple brand and Supabase-backed authentication and virtual accounting. The optional ERC-1155 path supports a local chain and Sepolia. On a chain purchase, PostgreSQL reserves simulated cash and completes the debit only after the server verifies the on-chain allocation. New databases start with both demo funding and blockchain allocation disabled.

## Continue here

1. The original Supabase schema already existed. The explicitly authorized forward migration is recorded on the hosted project as `20261219145114`. Financial checkpoints matched after the upgrade. Do not reapply the forward SQL there.
2. Two confirmed QA accounts passed the hosted Auth and PostgREST browser walkthrough. The ledger proved that simultaneous duplicate submissions from two browser tabs produced one debit. Mail delivery, deployment callbacks and database-session stress testing remain open.
3. Version 2 is deployed on Sepolia. The deployment receipt, all four instrument registrations and the funded issuer's role were verified. See the [public deployment record](../deployments/sepolia.json). Stockenize Supabase has the issuer migration recorded as `20261220123848`, and chain purchases are enabled on that database. The local app has verified Sepolia and Supabase credentials. Production Vercel returned `FUNCTION_INVOCATION_FAILED`; deploy the TypeScript import fix with server-side environment variables to restore the public endpoint. Before enabling public issuance, move contract admin and pauser roles to a fresh test wallet and revoke those roles from the deployer whose key was shared during setup. See [Sepolia setup](SEPOLIA_SETUP.md).

See [Final QA](FINAL_QA_REPORT.md) for observed results and open work. See [Test-chain settlement](BLOCKCHAIN.md) for contract compilation, local chain setup, and how a pending purchase is reconciled after an interruption. The PGlite harness uses Auth stubs and a single connection. Hardhat exercises the real Solidity contract on a disposable local EVM.

The refinement adds `20261220000100_profile_avatars.sql` and `20261220000200_profile_preferences.sql`. They have been exercised in the isolated harness and are pending installation in an authorized preview project. Review migration history before applying only the missing profile migrations to the already-upgraded Stockenize database. Match `VITE_TEST_CHAIN_ID` to the preview chain, set the recovery redirect allowlist, and run the hosted acceptance scenarios described in [Deployment](DEPLOYMENT.md).

The hosted catalog check confirmed that both profile migrations are pending. The frontend supports name-only edits and onboarding with current settings on the base Data API. Deploy the updated frontend for these paths. After verifying a backup, apply the two pending profile migrations in order for combined edits, stored tutorial completion and avatars. Then verify registration and email delivery with a dedicated mailbox.
