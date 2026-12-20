# Educational test-chain settlement

Stockenize supports an optional ERC-1155 contract for local development and Ethereum Sepolia. One contract registers multiple instruments by ticker. One demo token uses 1,000,000 integer base units. Tokens cannot be transferred. They confer no ownership, dividends, custody rights or redemption value. The normal database simulation stays available when `blockchain_enabled` is false. [OpenZeppelin ERC-1155 contract reference](https://docs.openzeppelin.com/contracts/5.x/api/token/erc1155)

## How a purchase settles

1. The investor reviews the exact database price and fee, and creates an idempotent order. The database pins its settlement mode at creation.
2. On a chain order the investor connects a compatible externally owned wallet (such as MetaMask), selects the configured network and signs a challenge bound to the site, authenticated user, order, chain and contract.
3. A same-origin Vercel Function verifies the Supabase identity and wallet proof. Its server-only RPC locks the wallet and order, validates the price, fee and balance, and reserves available cash. Each cash wallet supports one active reservation. A blockchain wallet is associated with one Stockenize user per chain and contract.
4. The server signs a 30-minute EIP-712 allocation for the fixed recipient and exact quantity. The investor explicitly submits it using test gas. The ERC-1155 contract validates the signer role and the voucher, records the order once and emits an allocation event.
5. **Check confirmation** verifies the chain ID, configured contract, canonical block, successful receipt and exact allocation event. Sepolia uses the RPC's finalized block. Only then does PostgreSQL atomically debit cash, write the ledger and record the holding and chain receipt. The local development chain uses its latest block.
6. If an authorization expires, a subsequent status check releases the cash only after the server proves no issuance at a block beyond the deadline. Rejected, paused, dropped or reverted attempts remain recoverable. Reopen the pending receipt in Activity and check confirmation before retrying. No worker automatically submits or replays purchases.

If configuration changes while an allocation is pending, restore its original chain and contract configuration to reconcile it. Keep the original RPC and contract accessible until pending orders are closed. Do not manually credit cash, discard reservations or substitute a different contract to resolve an RPC failure. A contract admin can pause issuance and revoke or replace the issuer role. Keep the deployment admin and the server issuer separate.

## Local setup

1. Run `npm ci`, `npm run chain:compile` and `npm run test:chain`.
2. In a separate terminal run `npm run chain:node`. The Hardhat development accounts have publicly known disposable keys and must only be used on the local node.
3. Generate a separate development issuer with a local wallet or viem. Put its **address** in ignored `.env.chain.local` as `CHAIN_ISSUER_ADDRESS`. Set `CHAIN_ID=31337` and `CHAIN_RPC_URL=http://127.0.0.1:8545` in that file. Run `npm run chain:deploy` and record its reported contract address. The script registers BBCA, BBRI, GOTO and TLKM from the reference seed. Set `CHAIN_INSTRUMENTS` to override the comma-separated list.
4. Configure a disposable Supabase project with Auth and the migrated schema. In ignored `.env.local` set the two public Supabase variables and the server-only `SUPABASE_SERVICE_ROLE_KEY`, `CHAIN_ID`, `CHAIN_RPC_URL`, `CHAIN_CONTRACT_ADDRESS` and `CHAIN_ISSUER_PRIVATE_KEY`. The issuer key is the key corresponding to `CHAIN_ISSUER_ADDRESS`. Vite mounts the same function locally in both development and preview.
5. In that database, enable `demo_enabled` for virtual top-ups and `blockchain_enabled` for new purchases after verifying the contract configuration. Start `npm run dev` or run `npm run build` followed by `npm run preview`. Connect a disposable local account with test gas to chain 31337 in your wallet.

## Sepolia and Vercel

Enable the demo database settings only in the intended environment.

```sql
update public.app_settings
set value = 'true'::jsonb
where key in ('demo_enabled', 'blockchain_enabled');
```

Use a Sepolia RPC that supports finalized blocks, archive reads for recent finalized state, log filters and transaction receipts. In ignored `.env.chain.local` set chain ID 11155111, the RPC URL, the funded Sepolia-only `CHAIN_DEPLOYER_PRIVATE_KEY` and the independent `CHAIN_ISSUER_ADDRESS`. Run `npm run chain:deploy`. Set the server variables from step 4 in the Vercel **Preview** environment, plus the public Supabase configuration. Keep the issuer key, deployer key, service-role key and private RPC credentials out of all `VITE_` variables and Git. Supply only test ETH.

Users' wallet addresses and allocation events are public on Sepolia. The event contains an opaque order reference, wallet, instrument and quantity. The application identity, simulated cash values and challenge signature stay outside the contract. The app shows a Sepolia explorer link on confirmed receipts.

The automated integration suite covers the contract and reconciliation on Hardhat and isolated PostgreSQL. Sepolia issuance, browser wallet extensions and hosted Supabase require separate acceptance. Mainnet is unsupported.

Profile connects, shows, copies and switches the injected wallet and can disconnect it from Stockenize. Only the per-user connection preference is saved in the browser. Profile’s network hint defaults to Sepolia and can be set with `VITE_TEST_CHAIN_ID=31337` for local runs. The receipt uses the server’s network details and still requires the existing signed ownership proof before a database association is stored.

Once submitted, keep the receipt open for automatic confirmation checks, or reopen it from Activity. Use the manual confirmation button for immediate recovery. A confirmed canonical allocation is still required before settlement. Keep browser wallets and test ETH for local and Sepolia separate.
