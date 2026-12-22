# Financial business rules

Authoritative accounting is PostgreSQL, not the former local ledger. Currency is IDR, money fields are exact numeric scale0, quantities numeric(24,6), and one token represents one share in the simulation. One traditional lot is 100 shares. The educational contract can issue test tokens. The simulation carries no real asset backing or payment. New accounts start with zero cash and empty holdings.

Onboarding can be completed with the account’s existing name and investor preferences. The transaction RPCs continue to require persisted onboarding completion.

The configured initial fee is 50 basis points (0.5%); minimum investment is max(equity.minimum_purchase_amount, trading_rules.minimum_amount), initially Rp10.000. Wallet cap is Rp100.000.000. Quantity = floor(investment / authoritative price × 1,000,000) / 1,000,000. Fee = ceil(investment × fee_bps /10,000). Total debit = subtotal+fee. At the initial fee/cap, maximum investment is Rp99.502.487, leaving room for its rounded fee. Below-one-microtoken residual remains in acquisition cost. Formatting uses id-ID; display rounding does not modify ledger numbers.

## Purchase lifecycle

1. UI retrieves quote_purchase for the selected ticker/amount. Invalid/out-of-range values are rejected; no browser-provided fee/balance is trusted.
2. Confirmation creates a pending transaction and order using the current DB quote, an opaque UUID idempotency key and own wallet/portfolio. Wallet lock serializes competing creations. Same key+same payload returns the same transaction; a different payload raises a conflict.
3. Processing calls execute_transaction. It always locks own wallet before transaction, checks actual ownership, status, equity activity, current price/fee and available cash. A changed quote becomes a stored failed result instead of charging a new price without review.
   In test-chain mode the wallet reserves cash against the reviewed quote. Available cash excludes the reservation. A verified finalized receipt is required for the debit, and a verified expired allocation releases the reservation.
4. Success debits the wallet, inserts one debit ledger row, upserts quantity/cost and marks order+transaction completed in one database transaction. Only after that stored result is shown may the UI report success.
5. Expected insufficient funds/simulated failure creates a failed terminal result, no debit/ledger/holding. Unexpected constraint/storage errors are not swallowed: PostgreSQL rolls back all mutations. A pre-existing pending creation remains pending and can be explicitly retried after the underlying issue is resolved.

Completed/failed IDs cannot settle again. Transactions have unique (user_id,idempotency_key); orders/top-ups have matching uniqueness and unique transaction linkage; wallet_ledger has unique transaction_id. Wallet row locks and balance checks prevent overspending by simultaneous sessions. Embedded queued-request tests exercise idempotency/competing attempts; true concurrent connection lock scheduling needs local/hosted PostgreSQL integration validation.

## Funding lifecycle

create_demo_top_up validates active method, integer amount and current wallet cap, creates a unique reference and pending request. Both creation and execution require app_settings.demo_enabled=true. The seed default is false. Success credits once and inserts a credit ledger entry with before/after amounts; failed requests credit nothing. Reconnection never auto-queues or replays a financial mutation. A future real-money environment must remove/disable these credit functions and credit only after authenticated, replay-protected payment webhook verification on a trusted server.

## Portfolio calculations

Holdings unique by portfolio/equity. total_cost is cumulative invested subtotal excluding fees. Generated average_purchase_price = total_cost / quantity, rounded to six decimal DB places. Market value = round(quantity × current_price); unrealized gain = market value − total_cost. Portfolio value is the sum of rounded market values, and account value adds current cash. Gain % divides gain by cost (zero if no cost); allocation uses equity value. Displayed percentages may not sum to exactly100 after rounding. Fees reduce account cash and are excluded from the displayed unrealized position gain. v_portfolio_summary and v_portfolio_holdings derive values instead of storing redundant market valuations.

SessionStorage stores only opaque pending-request idempotency metadata to recover uncertain responses in that browser; no wallet/portfolio cache is persisted. Metadata is removed on acknowledged creation and logout. SQL remains authoritative across devices. If creation succeeded but the response was lost, explicitly retrying the same payload/key returns the same request. Pending requests are visible in history. A user can change the amount, producing a new intentional attempt. There is no offline queue.

After ownership verification the issuer pays Sepolia test gas. A broadcast hash indicates submission. Only a finalized, verified mint settles IDR and holdings. The receipt, account and authenticated scheduler can retry reconciliation. An expired authorization releases the cash reservation only when finalized state proves no allocation.
