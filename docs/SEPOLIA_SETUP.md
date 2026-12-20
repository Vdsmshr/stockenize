# Deploy Stockenize to Ethereum Sepolia

Vercel uses Sepolia chain ID 11155111 (0xaa36a7). Hardhat chain ID 31337 is for local development and automated testing. IDR funding, orders and holdings are simulated. Only the deployer and issuer need test ETH.

## Prepare the wallets and RPC

1. Install Node 24 and run `npm ci`. Enable test networks in MetaMask and select **Sepolia**. Set up dedicated deployer and issuer accounts and a third QA recipient. Keep the privileged test-wallet backups private.
2. Create an **Ethereum / Sepolia** app in Alchemy and copy its HTTPS RPC URL. An Infura/MetaMask Developer Sepolia endpoint also works. The provider must support finalized blocks, block-tagged reads, logs and receipts. [Alchemy Dashboard](https://dashboard.alchemy.com/) · [MetaMask Developer](https://developer.metamask.io/)
3. Request free Sepolia ETH for both privileged addresses. If one faucet is unavailable or its free eligibility requirements are unmet, try another listed faucet or request test ETH from a university test wallet. [Sepolia faucet list](https://ethereum.org/developers/docs/networks/#sepolia)

## Set variables

| Variable | Exposure and location | Value |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Public, `.env.local` and Vercel Preview | Designated Supabase Project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Public, local and Preview | Supabase API Keys, publishable key |
| `VITE_TEST_CHAIN_ID` | Public, local and Preview | `11155111` for Sepolia, the default. Use `31337` only with local Hardhat |
| `VITE_ENABLE_GOOGLE_AUTH` | Public, optional | Default false. Enable after configuring the Supabase Google provider |
| `CHAIN_ID` | Server, local and Preview. Also in `.env.chain.local` | `11155111` for Sepolia |
| `CHAIN_RPC_URL` | Private, local server, Preview and deployment terminal | Sepolia HTTPS RPC URL from the provider dashboard |
| `CHAIN_CONTRACT_ADDRESS` | Public address set server-side, local and Preview | Verified address from `deployments/sepolia.json` |
| `CHAIN_ISSUER_PRIVATE_KEY` | Private, local server and Preview | Dedicated funded Sepolia issuer key matching the address granted `ISSUER_ROLE` |
| `SUPABASE_SERVICE_ROLE_KEY` | Private, local server and Preview | Supabase API Keys, server-only service-role key |
| `CRON_SECRET` | Private, Preview server and scheduler | Matching high-entropy bearer secret for scheduled reconciliation |
| `CHAIN_DEPLOYER_PRIVATE_KEY` | Private, ignored `.env.chain.local` only | Funded dedicated Sepolia deployer key |
| `CHAIN_ISSUER_ADDRESS` | Public, ignored `.env.chain.local` | Issuer's public address |
| `CHAIN_INSTRUMENTS` | Optional, ignored `.env.chain.local` | Comma-separated tickers. Defaults to `BBCA,BBRI,GOTO,TLKM` |
| `CHAIN_DEPLOYMENT_TX_HASH` | Optional public recovery input in `.env.chain.local` | Original deployment hash when recovering or adopting a matching deployment |

Use `0x`-prefixed keys. Put local Vite server variables in ignored `.env.local` and deployment variables in ignored `.env.chain.local`. Vercel makes `VITE_` values public at build time. Keep privileged keys and the RPC URL outside those variables.

## Compile and deploy

Set `CHAIN_ID`, `CHAIN_RPC_URL`, `CHAIN_DEPLOYER_PRIVATE_KEY` and `CHAIN_ISSUER_ADDRESS` in `.env.chain.local`.

```sh
npm run chain:compile
npm run test:chain
npm run chain:deploy
```

`chain:deploy` repeats compilation and tests before broadcasting. The script verifies the RPC network, estimates gas, checks the deployer balance and waits for two Sepolia confirmations. The constructor grants the separate issuer role. The script verifies deployment data, checks the issuer role and registers missing tickers. Read the address, transaction hash, block, deployment timestamp and version from `deployments/sepolia.json`.

Rerun with the same deployer and issuer to resume registrations. To adopt a matching version 2 deployment built with the same compiler and arguments, set `CHAIN_DEPLOYMENT_TX_HASH` to its creation transaction. If the record says `started` after interruption, first check the deployer's Sepolia activity. If broadcast occurred, supply its hash and rerun. If no transaction was broadcast, archive the incomplete local record before a fresh deploy. Reconcile old-contract reservations using their original configuration before switching the application to version 2.

To verify source, open the contract address on Sepolia Etherscan. Under **Contract → Verify and Publish**, select **Solidity (Standard-Json-Input)** and the exact compiler printed by `npm run chain:compile`. Upload `artifacts/StockenizeTokens.standard-input.json` and supply the ABI-encoded constructor addresses if prompted. Check **Read Contract** for `ISSUANCE_VERSION = 2`, `UNITS_PER_TOKEN = 1000000` and the issuer's role. The browser verification form does not require an Etherscan API key. [Sepolia Etherscan](https://sepolia.etherscan.io/)

## Configure Supabase and Vercel Preview

1. Back up the designated preview database and review migration history. For an empty database, choose `supabase/setup.sql` in the SQL Editor or apply ordered CLI migrations followed by the seed. For the project referenced in [Handoff](HANDOFF.md), verify the original blockchain migration is installed, then apply these files in order if missing.

   - `supabase/migrations/20261220000100_profile_avatars.sql`
   - `supabase/migrations/20261220000200_profile_preferences.sql`
   - `supabase/migrations/20261220000300_issuer_settlement.sql`

2. In the authorized Vercel project choose **Vite** and Node 24. Under **Settings → Environment Variables**, add the Preview variables from the table. Link the repository using `npx vercel link` if needed. Run `npx vercel` to deploy Preview and `npx vercel inspect <preview-url>` to check it. [Vercel Node.js runtime](https://vercel.com/docs/functions/runtimes/node-js)
3. In Supabase **Authentication → URL Configuration**, set the designated HTTPS origin as Site URL and add its exact `/auth/callback`, `/update-password` and `/update-password?recovery=1` URLs. Configure SMTP and verify email confirmation.
4. After checking the RPC, contract, issuer balance and Preview configuration, enable the flags in the designated Supabase SQL Editor.

   ```sql
   update public.app_settings
   set value = 'true'::jsonb
   where key in ('demo_enabled', 'blockchain_enabled');
   ```

5. For reconciliation with the browser closed, configure a scheduler to call `GET https://<preview-origin>/api/allocation` with `Authorization: Bearer <CRON_SECRET>`. For Supabase Cron, enable Cron and `pg_net`, then put the complete endpoint URL and bearer secret in Supabase Vault as `stockenize_allocation_url` and `stockenize_cron_secret`. Under **Integrations → Cron → Jobs**, create a SQL job with schedule `* * * * *` and this query. The scheduler needs a reachable Preview origin. If access is protected, configure the appropriate Vercel protection bypass separately. [Supabase Cron](https://supabase.com/docs/guides/cron)

   ```sql
   select net.http_get(
     url := (select decrypted_secret from vault.decrypted_secrets where name = 'stockenize_allocation_url'),
     headers := jsonb_build_object('Authorization', 'Bearer ' ||
       (select decrypted_secret from vault.decrypted_secrets where name = 'stockenize_cron_secret')),
     timeout_milliseconds := 45000
   );
   ```

Copy the verified Preview settings to Production only with explicit authorization.

## Verify the first purchase

1. Register or sign in as a QA user, complete onboarding, connect the QA recipient in Profile, approve the Sepolia switch and verify the address. The recipient can have zero Sepolia ETH.
2. Add simulated IDR, select an instrument, review the total and confirm the purchase. Check the destination on the processing screen and approve the ownership signature. The issuer submits and pays test gas.
3. Observe the pending receipt. Refresh or close and reopen Activity. After finalization, verify the stored hash and block. Follow **View Sepolia transaction** and verify the issuer, contract, successful receipt, allocation event and ERC-1155 mint. Compare the recipient's `balanceOf` with settled integer units.
4. Verify one ledger debit, the new holding and available IDR balance, and the same Activity receipt after signing out and back in. Check the deployment from another device while the local node is stopped.

## Recover a purchase

- **Vercel returns `FUNCTION_INVOCATION_FAILED`**. Deploy a revision that rewrites relative TypeScript imports during compilation. Check the Function runtime logs and verify that a `POST /api/allocation` without credentials returns JSON with HTTP 401. Set `CHAIN_CONTRACT_ADDRESS` plus the server-side `CHAIN_ISSUER_PRIVATE_KEY` and `SUPABASE_SERVICE_ROLE_KEY` for the target Vercel environment, then deploy again. `CHAIN_ISSUER_ADDRESS` and `CHAIN_INSTRUMENTS` are inputs to the contract deployment script.
- **Pending order without a reservation**. After restoring the API, open its existing `/processing/<id>` page on the configured app origin, sign in as the same account, and continue with wallet verification.

- **Signature rejected or expired**. Reconnect on Sepolia and request a fresh signature. Keep the original recipient for an existing reservation.
- **Issuer busy or RPC unavailable**. Reopen the pending Activity receipt. Automatic checks verify existing state. A user can explicitly retry if no submission is recorded. A failed response may still precede a successful mint.
- **Recorded broadcast dropped or reverted**. Wait for finalized state to establish either issuance or a block beyond the 30-minute authorization deadline with no issuance. Start a new purchase after expiry releases the reservation.
- **Mint succeeded but Supabase failed**. Restore connectivity so reconciliation can locate the mint by order and retry database settlement. Keep the original deployment configuration until all its pending purchases close. Review scheduled job responses for failures.
