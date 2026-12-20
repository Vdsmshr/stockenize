# Educational test-chain settlement

The app uses Ethereum Sepolia on Vercel and allows local Hardhat for development. ERC-1155 tokens are non-transferable representations of simulated fractional holdings. One token is 1,000,000 integer base units. The original database simulation remains available with `blockchain_enabled` off.

## How a purchase settles

1. The investor creates an idempotent purchase using the reviewed quote. The database pins its settlement mode.
2. The investor connects an EOA and signs an order-bound ownership challenge. The challenge binds the site, account, recipient, chain, contract, unique nonce and five-minute expiry. SQL consumes it once while reserving cash.
3. The server verifies the Supabase user, wallet proof, on-chain instrument and issuer role. PostgreSQL locks the purchase and wallet, recalculates the quote, fixes the recipient and integer quantity and reserves available cash.
4. The server submits `allocate` from the dedicated issuer and records the broadcast hash. An expiring SQL lease serializes issuer submissions across functions. The contract enforces the issuer role, deadline, instrument, quantity and one allocation per order.
5. Receipt verification checks finalized contract state on Sepolia, the canonical receipt, its exact allocation event and matching ERC-1155 mint. PostgreSQL then atomically debits IDR, records the ledger and updates the holding. Local Hardhat uses its latest block.
6. A missing response or database write is recoverable using the on-chain order reference. The receipt and account poll with backoff. An authenticated scheduler can reconcile while the application is closed. A finalized block past the deadline with no allocation releases cash.

The public chain records an opaque order reference, recipient, instrument and quantity. The challenge signature, account identity and IDR ledger stay off-chain. The contract retains legacy voucher redemption for compatibility. New purchases use issuer submission.

## Local Hardhat

1. Run `npm ci`, `npm run chain:compile` and `npm run test:chain`. Start `npm run chain:node` in a separate terminal.
2. Use one disposable Hardhat account as issuer and a different one as deployer. In `.env.chain.local` set `CHAIN_ID=31337`, `CHAIN_RPC_URL=http://127.0.0.1:8545` and `CHAIN_ISSUER_ADDRESS`. Run `npm run chain:deploy`. The local deployment record is in `artifacts/hardhat-deployment.json`. After resetting a disposable node, move its obsolete record aside before deploying to the new node.
3. Install the schema in a disposable Supabase instance. Add the server and public variables from [Sepolia setup](SEPOLIA_SETUP.md) to `.env.local`, using the local RPC, contract and issuer key and `31337` for both chain settings. Enable demo funding and blockchain mode in that database.
4. Start `npm run dev` or run `npm run build` followed by `npm run preview`. Use a disposable recipient account. Keep all Hardhat keys confined to the loopback chain.

## Sepolia and Vercel

Follow the [Sepolia setup and acceptance guide](SEPOLIA_SETUP.md). Preserve the chain and contract configuration for unresolved orders. Keep separate admin and issuer wallets. The admin can pause issuance or revoke the issuer role. Issuer and RPC configuration, actual Sepolia transactions and wallet extension acceptance require a real preview environment.
