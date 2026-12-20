# Development handoff

Stockenize uses the supplied purple brand and Supabase-backed authentication and virtual accounting. The optional ERC-1155 path supports a local chain and Sepolia. On a chain purchase, PostgreSQL reserves simulated cash and completes the debit only after the server verifies the on-chain allocation. New databases start with both demo funding and blockchain allocation disabled.

## Continue here

1. The original Supabase schema already existed. The explicitly authorized forward migration is recorded on the hosted project as `20261219145114`. Financial checkpoints matched after the upgrade, and chain mode remains off. Do not reapply the forward SQL there.
2. Two confirmed QA accounts passed the hosted Auth and PostgREST browser walkthrough. The ledger proved that simultaneous duplicate submissions from two browser tabs produced one debit. Mail delivery, deployment callbacks and database-session stress testing remain open.
3. Configure a Vercel Preview deployment and smoke test it. Deploy the contract to Sepolia and configure server variables before enabling chain mode in the designated test environment.

See [Final QA](FINAL_QA_REPORT.md) for observed results and open work. See [Test-chain settlement](BLOCKCHAIN.md) for contract compilation, local chain setup, and how a pending purchase is reconciled after an interruption. The PGlite harness uses Auth stubs and a single connection. Hardhat exercises the real Solidity contract on a disposable local EVM.

The refinement adds `20261220000100_profile_avatars.sql` and `20261220000200_profile_preferences.sql`. They have been exercised in the isolated harness and are pending installation in an authorized preview project. Apply only these new migrations to an already-upgraded database. Match `VITE_TEST_CHAIN_ID` to the preview chain, set the recovery redirect allowlist, and run the hosted acceptance scenarios described in [Deployment](DEPLOYMENT.md).
