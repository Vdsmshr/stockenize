# Database schema

Generated from the actual migrated isolated PostgreSQL schema with `npm run db:docs`. SQL migrations are authoritative. PostgreSQL 15+; IDR amounts use exact scale-zero numeric, quantities use six decimals. Timestamps are timezone-aware. Table access is detailed in RLS_POLICIES.md.

## app_settings

| Column | PostgreSQL type | Nullable | Default / generation |
| --- | --- | --- | --- |
| key | text | No | — |
| value | jsonb | No | — |
| description | text | No | — |
| updated_at | timestamp with time zone | No | now() |

Constraints:

- `app_settings_description_not_null`: NOT NULL description
- `app_settings_key_not_null`: NOT NULL key
- `app_settings_pkey`: PRIMARY KEY (key)
- `app_settings_updated_at_not_null`: NOT NULL updated_at
- `app_settings_value_not_null`: NOT NULL value

Indexes:

- `app_settings_pkey`: `CREATE UNIQUE INDEX app_settings_pkey ON public.app_settings USING btree (key)`

## blockchain_allocations

| Column | PostgreSQL type | Nullable | Default / generation |
| --- | --- | --- | --- |
| transaction_id | uuid | No | — |
| user_id | uuid | No | — |
| wallet_id | uuid | No | — |
| chain_id | integer | No | — |
| contract_address | text | No | — |
| wallet_address | text | No | — |
| symbol | text | No | — |
| micro_units | bigint | No | — |
| deadline | bigint | No | — |
| status | text | No | 'reserved'::text |
| tx_hash | text | Yes | — |
| block_number | bigint | Yes | — |
| submitted_tx_hash | text | Yes | — |
| next_reconcile_at | timestamp with time zone | No | now() |

Constraints:

- `blockchain_allocations_block_number_check`: CHECK ((block_number > 0))
- `blockchain_allocations_chain_id_check`: CHECK ((chain_id = ANY (ARRAY[31337, 11155111])))
- `blockchain_allocations_chain_id_contract_address_tx_hash_key`: UNIQUE (chain_id, contract_address, tx_hash)
- `blockchain_allocations_chain_id_not_null`: NOT NULL chain_id
- `blockchain_allocations_check`: CHECK ((((status = 'confirmed'::text) AND (tx_hash IS NOT NULL) AND (block_number IS NOT NULL)) OR ((status <> 'confirmed'::text) AND (tx_hash IS NULL) AND (block_number IS NULL))))
- `blockchain_allocations_contract_address_check`: CHECK ((contract_address ~ '^0x[0-9a-f]{40}$'::text))
- `blockchain_allocations_contract_address_not_null`: NOT NULL contract_address
- `blockchain_allocations_deadline_check`: CHECK ((deadline > 0))
- `blockchain_allocations_deadline_not_null`: NOT NULL deadline
- `blockchain_allocations_micro_units_check`: CHECK ((micro_units > 0))
- `blockchain_allocations_micro_units_not_null`: NOT NULL micro_units
- `blockchain_allocations_next_reconcile_at_not_null`: NOT NULL next_reconcile_at
- `blockchain_allocations_pkey`: PRIMARY KEY (transaction_id)
- `blockchain_allocations_status_check`: CHECK ((status = ANY (ARRAY['reserved'::text, 'confirmed'::text, 'expired'::text])))
- `blockchain_allocations_status_not_null`: NOT NULL status
- `blockchain_allocations_submitted_tx_hash_check`: CHECK ((submitted_tx_hash ~ '^0x[0-9a-f]{64}$'::text))
- `blockchain_allocations_symbol_check`: CHECK ((symbol ~ '^[A-Z0-9]{1,12}$'::text))
- `blockchain_allocations_symbol_not_null`: NOT NULL symbol
- `blockchain_allocations_transaction_id_fkey`: FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE RESTRICT
- `blockchain_allocations_transaction_id_not_null`: NOT NULL transaction_id
- `blockchain_allocations_tx_hash_check`: CHECK ((tx_hash ~ '^0x[0-9a-f]{64}$'::text))
- `blockchain_allocations_user_id_fkey`: FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE RESTRICT
- `blockchain_allocations_user_id_not_null`: NOT NULL user_id
- `blockchain_allocations_wallet_address_check`: CHECK ((wallet_address ~ '^0x[0-9a-f]{40}$'::text))
- `blockchain_allocations_wallet_address_not_null`: NOT NULL wallet_address
- `blockchain_allocations_wallet_id_fkey`: FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE RESTRICT
- `blockchain_allocations_wallet_id_not_null`: NOT NULL wallet_id

Indexes:

- `blockchain_allocations_chain_id_contract_address_tx_hash_key`: `CREATE UNIQUE INDEX blockchain_allocations_chain_id_contract_address_tx_hash_key ON public.blockchain_allocations USING btree (chain_id, contract_address, tx_hash)`
- `blockchain_allocations_pkey`: `CREATE UNIQUE INDEX blockchain_allocations_pkey ON public.blockchain_allocations USING btree (transaction_id)`
- `blockchain_allocations_user`: `CREATE INDEX blockchain_allocations_user ON public.blockchain_allocations USING btree (user_id)`
- `blockchain_one_reservation`: `CREATE UNIQUE INDEX blockchain_one_reservation ON public.blockchain_allocations USING btree (wallet_id) WHERE (status = 'reserved'::text)`
- `blockchain_reconcile_due`: `CREATE INDEX blockchain_reconcile_due ON public.blockchain_allocations USING btree (chain_id, contract_address, next_reconcile_at) WHERE (status = 'reserved'::text)`

## companies

| Column | PostgreSQL type | Nullable | Default / generation |
| --- | --- | --- | --- |
| id | uuid | No | gen_random_uuid() |
| name | text | No | — |
| ticker | text | No | — |
| sector_id | uuid | No | — |
| description | text | No | ''::text |
| logo_url | text | Yes | — |
| created_at | timestamp with time zone | No | now() |
| updated_at | timestamp with time zone | No | now() |

Constraints:

- `companies_created_at_not_null`: NOT NULL created_at
- `companies_description_not_null`: NOT NULL description
- `companies_id_not_null`: NOT NULL id
- `companies_name_not_null`: NOT NULL name
- `companies_pkey`: PRIMARY KEY (id)
- `companies_sector_id_fkey`: FOREIGN KEY (sector_id) REFERENCES sectors(id) ON DELETE RESTRICT
- `companies_sector_id_not_null`: NOT NULL sector_id
- `companies_ticker_key`: UNIQUE (ticker)
- `companies_ticker_not_null`: NOT NULL ticker
- `companies_updated_at_not_null`: NOT NULL updated_at

Indexes:

- `companies_pkey`: `CREATE UNIQUE INDEX companies_pkey ON public.companies USING btree (id)`
- `companies_sector_idx`: `CREATE INDEX companies_sector_idx ON public.companies USING btree (sector_id)`
- `companies_ticker_key`: `CREATE UNIQUE INDEX companies_ticker_key ON public.companies USING btree (ticker)`

## equities

| Column | PostgreSQL type | Nullable | Default / generation |
| --- | --- | --- | --- |
| id | uuid | No | gen_random_uuid() |
| company_id | uuid | No | — |
| symbol | text | No | — |
| display_name | text | No | — |
| currency | text | No | 'IDR'::text |
| current_price | numeric(18,0) | No | — |
| previous_close | numeric(18,0) | No | — |
| minimum_purchase_amount | numeric(18,0) | No | 10000 |
| shares_per_token | numeric(18,6) | No | 1 |
| is_active | boolean | No | true |
| data_label | text | No | 'Simulated prices'::text |
| created_at | timestamp with time zone | No | now() |
| updated_at | timestamp with time zone | No | now() |

Constraints:

- `equities_company_id_fkey`: FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE RESTRICT
- `equities_company_id_key`: UNIQUE (company_id)
- `equities_company_id_not_null`: NOT NULL company_id
- `equities_created_at_not_null`: NOT NULL created_at
- `equities_currency_check`: CHECK ((currency = 'IDR'::text))
- `equities_currency_not_null`: NOT NULL currency
- `equities_current_price_check`: CHECK (((current_price >= (1)::numeric) AND (current_price <= (100000000)::numeric)))
- `equities_current_price_not_null`: NOT NULL current_price
- `equities_data_label_not_null`: NOT NULL data_label
- `equities_display_name_not_null`: NOT NULL display_name
- `equities_id_not_null`: NOT NULL id
- `equities_is_active_not_null`: NOT NULL is_active
- `equities_minimum_purchase_amount_check`: CHECK ((minimum_purchase_amount >= (10000)::numeric))
- `equities_minimum_purchase_amount_not_null`: NOT NULL minimum_purchase_amount
- `equities_pkey`: PRIMARY KEY (id)
- `equities_previous_close_check`: CHECK (((previous_close >= (1)::numeric) AND (previous_close <= (100000000)::numeric)))
- `equities_previous_close_not_null`: NOT NULL previous_close
- `equities_shares_per_token_check`: CHECK ((shares_per_token = (1)::numeric))
- `equities_shares_per_token_not_null`: NOT NULL shares_per_token
- `equities_symbol_check`: CHECK ((symbol ~ '^[A-Z0-9]{1,12}$'::text))
- `equities_symbol_key`: UNIQUE (symbol)
- `equities_symbol_not_null`: NOT NULL symbol
- `equities_updated_at_not_null`: NOT NULL updated_at

Indexes:

- `equities_company_id_key`: `CREATE UNIQUE INDEX equities_company_id_key ON public.equities USING btree (company_id)`
- `equities_pkey`: `CREATE UNIQUE INDEX equities_pkey ON public.equities USING btree (id)`
- `equities_symbol_key`: `CREATE UNIQUE INDEX equities_symbol_key ON public.equities USING btree (symbol)`

## equity_price_history

| Column | PostgreSQL type | Nullable | Default / generation |
| --- | --- | --- | --- |
| id | uuid | No | gen_random_uuid() |
| equity_id | uuid | No | — |
| price | numeric(18,2) | No | — |
| recorded_at | timestamp with time zone | No | — |
| is_synthetic | boolean | No | true |

Constraints:

- `equity_price_history_equity_id_fkey`: FOREIGN KEY (equity_id) REFERENCES equities(id) ON DELETE CASCADE
- `equity_price_history_equity_id_not_null`: NOT NULL equity_id
- `equity_price_history_equity_id_recorded_at_key`: UNIQUE (equity_id, recorded_at)
- `equity_price_history_id_not_null`: NOT NULL id
- `equity_price_history_is_synthetic_not_null`: NOT NULL is_synthetic
- `equity_price_history_pkey`: PRIMARY KEY (id)
- `equity_price_history_price_check`: CHECK (((price > (0)::numeric) AND (price <> 'NaN'::numeric)))
- `equity_price_history_price_not_null`: NOT NULL price
- `equity_price_history_recorded_at_not_null`: NOT NULL recorded_at

Indexes:

- `equity_price_history_equity_id_recorded_at_key`: `CREATE UNIQUE INDEX equity_price_history_equity_id_recorded_at_key ON public.equity_price_history USING btree (equity_id, recorded_at)`
- `equity_price_history_pkey`: `CREATE UNIQUE INDEX equity_price_history_pkey ON public.equity_price_history USING btree (id)`
- `history_equity_time_idx`: `CREATE INDEX history_equity_time_idx ON public.equity_price_history USING btree (equity_id, recorded_at DESC)`

## holdings

| Column | PostgreSQL type | Nullable | Default / generation |
| --- | --- | --- | --- |
| id | uuid | No | gen_random_uuid() |
| portfolio_id | uuid | No | — |
| equity_id | uuid | No | — |
| quantity | numeric(24,6) | No | — |
| total_cost | numeric(18,0) | No | — |
| average_purchase_price | numeric(24,6) | Yes | (total_cost / quantity) |
| created_at | timestamp with time zone | No | now() |
| updated_at | timestamp with time zone | No | now() |

Constraints:

- `holdings_created_at_not_null`: NOT NULL created_at
- `holdings_equity_id_fkey`: FOREIGN KEY (equity_id) REFERENCES equities(id) ON DELETE RESTRICT
- `holdings_equity_id_not_null`: NOT NULL equity_id
- `holdings_id_not_null`: NOT NULL id
- `holdings_pkey`: PRIMARY KEY (id)
- `holdings_portfolio_id_equity_id_key`: UNIQUE (portfolio_id, equity_id)
- `holdings_portfolio_id_fkey`: FOREIGN KEY (portfolio_id) REFERENCES portfolios(id) ON DELETE RESTRICT
- `holdings_portfolio_id_not_null`: NOT NULL portfolio_id
- `holdings_quantity_check`: CHECK (((quantity > (0)::numeric) AND (quantity <> 'NaN'::numeric)))
- `holdings_quantity_not_null`: NOT NULL quantity
- `holdings_total_cost_check`: CHECK (((total_cost > (0)::numeric) AND (total_cost <> 'NaN'::numeric)))
- `holdings_total_cost_not_null`: NOT NULL total_cost
- `holdings_updated_at_not_null`: NOT NULL updated_at

Indexes:

- `holdings_equity_idx`: `CREATE INDEX holdings_equity_idx ON public.holdings USING btree (equity_id)`
- `holdings_pkey`: `CREATE UNIQUE INDEX holdings_pkey ON public.holdings USING btree (id)`
- `holdings_portfolio_id_equity_id_key`: `CREATE UNIQUE INDEX holdings_portfolio_id_equity_id_key ON public.holdings USING btree (portfolio_id, equity_id)`

## investor_profiles

| Column | PostgreSQL type | Nullable | Default / generation |
| --- | --- | --- | --- |
| id | uuid | No | gen_random_uuid() |
| user_id | uuid | No | — |
| investor_type | text | No | 'individual'::text |
| investment_experience | text | No | 'beginner'::text |
| investment_goal | text | No | 'learning'::text |
| risk_tolerance | text | No | 'moderate'::text |
| monthly_investment_budget | numeric(18,0) | No | 0 |
| onboarding_completed | boolean | No | false |
| created_at | timestamp with time zone | No | now() |
| updated_at | timestamp with time zone | No | now() |
| tutorial_completed_at | timestamp with time zone | Yes | — |

Constraints:

- `investor_profiles_created_at_not_null`: NOT NULL created_at
- `investor_profiles_id_not_null`: NOT NULL id
- `investor_profiles_investment_experience_check`: CHECK ((investment_experience = ANY (ARRAY['beginner'::text, 'experienced'::text])))
- `investor_profiles_investment_experience_not_null`: NOT NULL investment_experience
- `investor_profiles_investment_goal_check`: CHECK ((investment_goal = ANY (ARRAY['learning'::text, 'growth'::text, 'income'::text])))
- `investor_profiles_investment_goal_not_null`: NOT NULL investment_goal
- `investor_profiles_investor_type_check`: CHECK ((investor_type = ANY (ARRAY['individual'::text, 'corporate'::text])))
- `investor_profiles_investor_type_not_null`: NOT NULL investor_type
- `investor_profiles_monthly_investment_budget_check`: CHECK (((monthly_investment_budget >= (0)::numeric) AND (monthly_investment_budget <= (100000000)::numeric)))
- `investor_profiles_monthly_investment_budget_not_null`: NOT NULL monthly_investment_budget
- `investor_profiles_onboarding_completed_not_null`: NOT NULL onboarding_completed
- `investor_profiles_pkey`: PRIMARY KEY (id)
- `investor_profiles_risk_tolerance_check`: CHECK ((risk_tolerance = ANY (ARRAY['conservative'::text, 'moderate'::text, 'aggressive'::text])))
- `investor_profiles_risk_tolerance_not_null`: NOT NULL risk_tolerance
- `investor_profiles_updated_at_not_null`: NOT NULL updated_at
- `investor_profiles_user_id_fkey`: FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE
- `investor_profiles_user_id_key`: UNIQUE (user_id)
- `investor_profiles_user_id_not_null`: NOT NULL user_id

Indexes:

- `investor_profiles_pkey`: `CREATE UNIQUE INDEX investor_profiles_pkey ON public.investor_profiles USING btree (id)`
- `investor_profiles_user_id_key`: `CREATE UNIQUE INDEX investor_profiles_user_id_key ON public.investor_profiles USING btree (user_id)`

## orders

| Column | PostgreSQL type | Nullable | Default / generation |
| --- | --- | --- | --- |
| id | uuid | No | gen_random_uuid() |
| transaction_id | uuid | No | — |
| user_id | uuid | No | — |
| equity_id | uuid | No | — |
| portfolio_id | uuid | No | — |
| order_type | text | No | 'buy'::text |
| quantity | numeric(24,6) | No | — |
| unit_price | numeric(18,0) | No | — |
| subtotal | numeric(18,0) | No | — |
| fee | numeric(18,0) | No | — |
| total_amount | numeric(18,0) | No | — |
| status | operation_status | No | 'pending'::operation_status |
| idempotency_key | uuid | No | — |
| created_at | timestamp with time zone | No | now() |
| completed_at | timestamp with time zone | Yes | — |

Constraints:

- `orders_check`: CHECK ((total_amount = (subtotal + fee)))
- `orders_created_at_not_null`: NOT NULL created_at
- `orders_equity_id_fkey`: FOREIGN KEY (equity_id) REFERENCES equities(id) ON DELETE RESTRICT
- `orders_equity_id_not_null`: NOT NULL equity_id
- `orders_fee_check`: CHECK ((fee >= (0)::numeric))
- `orders_fee_not_null`: NOT NULL fee
- `orders_id_not_null`: NOT NULL id
- `orders_idempotency_key_not_null`: NOT NULL idempotency_key
- `orders_order_type_check`: CHECK ((order_type = 'buy'::text))
- `orders_order_type_not_null`: NOT NULL order_type
- `orders_pkey`: PRIMARY KEY (id)
- `orders_portfolio_id_fkey`: FOREIGN KEY (portfolio_id) REFERENCES portfolios(id) ON DELETE RESTRICT
- `orders_portfolio_id_not_null`: NOT NULL portfolio_id
- `orders_quantity_check`: CHECK (((quantity > (0)::numeric) AND (quantity <> 'NaN'::numeric)))
- `orders_quantity_not_null`: NOT NULL quantity
- `orders_status_not_null`: NOT NULL status
- `orders_subtotal_check`: CHECK (((subtotal >= (10000)::numeric) AND (subtotal <= (100000000)::numeric)))
- `orders_subtotal_not_null`: NOT NULL subtotal
- `orders_total_amount_not_null`: NOT NULL total_amount
- `orders_transaction_id_fkey`: FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE RESTRICT
- `orders_transaction_id_key`: UNIQUE (transaction_id)
- `orders_transaction_id_not_null`: NOT NULL transaction_id
- `orders_unit_price_check`: CHECK (((unit_price >= (1)::numeric) AND (unit_price <= (100000000)::numeric)))
- `orders_unit_price_not_null`: NOT NULL unit_price
- `orders_user_id_fkey`: FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE RESTRICT
- `orders_user_id_idempotency_key_key`: UNIQUE (user_id, idempotency_key)
- `orders_user_id_not_null`: NOT NULL user_id

Indexes:

- `orders_equity_idx`: `CREATE INDEX orders_equity_idx ON public.orders USING btree (equity_id)`
- `orders_pkey`: `CREATE UNIQUE INDEX orders_pkey ON public.orders USING btree (id)`
- `orders_portfolio_idx`: `CREATE INDEX orders_portfolio_idx ON public.orders USING btree (portfolio_id)`
- `orders_transaction_id_key`: `CREATE UNIQUE INDEX orders_transaction_id_key ON public.orders USING btree (transaction_id)`
- `orders_user_id_idempotency_key_key`: `CREATE UNIQUE INDEX orders_user_id_idempotency_key_key ON public.orders USING btree (user_id, idempotency_key)`
- `orders_user_idx`: `CREATE INDEX orders_user_idx ON public.orders USING btree (user_id, created_at DESC)`

## payment_methods

| Column | PostgreSQL type | Nullable | Default / generation |
| --- | --- | --- | --- |
| id | uuid | No | gen_random_uuid() |
| code | text | No | — |
| name | text | No | — |
| provider | text | No | 'Simulation'::text |
| logo_url | text | Yes | — |
| is_active | boolean | No | true |
| created_at | timestamp with time zone | No | now() |

Constraints:

- `payment_methods_code_key`: UNIQUE (code)
- `payment_methods_code_not_null`: NOT NULL code
- `payment_methods_created_at_not_null`: NOT NULL created_at
- `payment_methods_id_not_null`: NOT NULL id
- `payment_methods_is_active_not_null`: NOT NULL is_active
- `payment_methods_name_not_null`: NOT NULL name
- `payment_methods_pkey`: PRIMARY KEY (id)
- `payment_methods_provider_not_null`: NOT NULL provider

Indexes:

- `payment_methods_code_key`: `CREATE UNIQUE INDEX payment_methods_code_key ON public.payment_methods USING btree (code)`
- `payment_methods_pkey`: `CREATE UNIQUE INDEX payment_methods_pkey ON public.payment_methods USING btree (id)`

## portfolios

| Column | PostgreSQL type | Nullable | Default / generation |
| --- | --- | --- | --- |
| id | uuid | No | gen_random_uuid() |
| user_id | uuid | No | — |
| name | text | No | 'My portfolio'::text |
| created_at | timestamp with time zone | No | now() |
| updated_at | timestamp with time zone | No | now() |

Constraints:

- `portfolios_created_at_not_null`: NOT NULL created_at
- `portfolios_id_not_null`: NOT NULL id
- `portfolios_name_not_null`: NOT NULL name
- `portfolios_pkey`: PRIMARY KEY (id)
- `portfolios_updated_at_not_null`: NOT NULL updated_at
- `portfolios_user_id_fkey`: FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE RESTRICT
- `portfolios_user_id_key`: UNIQUE (user_id)
- `portfolios_user_id_not_null`: NOT NULL user_id

Indexes:

- `portfolios_pkey`: `CREATE UNIQUE INDEX portfolios_pkey ON public.portfolios USING btree (id)`
- `portfolios_user_id_key`: `CREATE UNIQUE INDEX portfolios_user_id_key ON public.portfolios USING btree (user_id)`

## profiles

| Column | PostgreSQL type | Nullable | Default / generation |
| --- | --- | --- | --- |
| id | uuid | No | — |
| full_name | text | No | 'Investor'::text |
| avatar_url | text | Yes | — |
| phone_number | text | Yes | — |
| created_at | timestamp with time zone | No | now() |
| updated_at | timestamp with time zone | No | now() |

Constraints:

- `profiles_created_at_not_null`: NOT NULL created_at
- `profiles_full_name_check`: CHECK (((char_length(full_name) >= 2) AND (char_length(full_name) <= 80)))
- `profiles_full_name_not_null`: NOT NULL full_name
- `profiles_id_fkey`: FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE
- `profiles_id_not_null`: NOT NULL id
- `profiles_phone_number_check`: CHECK (((phone_number IS NULL) OR (char_length(phone_number) <= 30)))
- `profiles_pkey`: PRIMARY KEY (id)
- `profiles_updated_at_not_null`: NOT NULL updated_at

Indexes:

- `profiles_pkey`: `CREATE UNIQUE INDEX profiles_pkey ON public.profiles USING btree (id)`

## sectors

| Column | PostgreSQL type | Nullable | Default / generation |
| --- | --- | --- | --- |
| id | uuid | No | gen_random_uuid() |
| name | text | No | — |
| description | text | No | ''::text |
| created_at | timestamp with time zone | No | now() |

Constraints:

- `sectors_created_at_not_null`: NOT NULL created_at
- `sectors_description_not_null`: NOT NULL description
- `sectors_id_not_null`: NOT NULL id
- `sectors_name_key`: UNIQUE (name)
- `sectors_name_not_null`: NOT NULL name
- `sectors_pkey`: PRIMARY KEY (id)

Indexes:

- `sectors_name_key`: `CREATE UNIQUE INDEX sectors_name_key ON public.sectors USING btree (name)`
- `sectors_pkey`: `CREATE UNIQUE INDEX sectors_pkey ON public.sectors USING btree (id)`

## top_up_requests

| Column | PostgreSQL type | Nullable | Default / generation |
| --- | --- | --- | --- |
| id | uuid | No | gen_random_uuid() |
| transaction_id | uuid | No | — |
| user_id | uuid | No | — |
| wallet_id | uuid | No | — |
| payment_method_id | uuid | No | — |
| amount | numeric(18,0) | No | — |
| fee | numeric(18,0) | No | 0 |
| status | operation_status | No | 'pending'::operation_status |
| reference_number | text | No | — |
| idempotency_key | uuid | No | — |
| created_at | timestamp with time zone | No | now() |
| completed_at | timestamp with time zone | Yes | — |

Constraints:

- `top_up_requests_amount_check`: CHECK (((amount >= (10000)::numeric) AND (amount <= (100000000)::numeric)))
- `top_up_requests_amount_not_null`: NOT NULL amount
- `top_up_requests_created_at_not_null`: NOT NULL created_at
- `top_up_requests_fee_check`: CHECK ((fee = (0)::numeric))
- `top_up_requests_fee_not_null`: NOT NULL fee
- `top_up_requests_id_not_null`: NOT NULL id
- `top_up_requests_idempotency_key_not_null`: NOT NULL idempotency_key
- `top_up_requests_payment_method_id_fkey`: FOREIGN KEY (payment_method_id) REFERENCES payment_methods(id) ON DELETE RESTRICT
- `top_up_requests_payment_method_id_not_null`: NOT NULL payment_method_id
- `top_up_requests_pkey`: PRIMARY KEY (id)
- `top_up_requests_reference_number_key`: UNIQUE (reference_number)
- `top_up_requests_reference_number_not_null`: NOT NULL reference_number
- `top_up_requests_status_not_null`: NOT NULL status
- `top_up_requests_transaction_id_fkey`: FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE RESTRICT
- `top_up_requests_transaction_id_key`: UNIQUE (transaction_id)
- `top_up_requests_transaction_id_not_null`: NOT NULL transaction_id
- `top_up_requests_user_id_fkey`: FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE RESTRICT
- `top_up_requests_user_id_idempotency_key_key`: UNIQUE (user_id, idempotency_key)
- `top_up_requests_user_id_not_null`: NOT NULL user_id
- `top_up_requests_wallet_id_fkey`: FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE RESTRICT
- `top_up_requests_wallet_id_not_null`: NOT NULL wallet_id

Indexes:

- `top_up_requests_pkey`: `CREATE UNIQUE INDEX top_up_requests_pkey ON public.top_up_requests USING btree (id)`
- `top_up_requests_reference_number_key`: `CREATE UNIQUE INDEX top_up_requests_reference_number_key ON public.top_up_requests USING btree (reference_number)`
- `top_up_requests_transaction_id_key`: `CREATE UNIQUE INDEX top_up_requests_transaction_id_key ON public.top_up_requests USING btree (transaction_id)`
- `top_up_requests_user_id_idempotency_key_key`: `CREATE UNIQUE INDEX top_up_requests_user_id_idempotency_key_key ON public.top_up_requests USING btree (user_id, idempotency_key)`
- `topup_method_idx`: `CREATE INDEX topup_method_idx ON public.top_up_requests USING btree (payment_method_id)`
- `topup_user_idx`: `CREATE INDEX topup_user_idx ON public.top_up_requests USING btree (user_id, created_at DESC)`
- `topup_wallet_idx`: `CREATE INDEX topup_wallet_idx ON public.top_up_requests USING btree (wallet_id)`

## transactions

| Column | PostgreSQL type | Nullable | Default / generation |
| --- | --- | --- | --- |
| id | uuid | No | gen_random_uuid() |
| user_id | uuid | No | — |
| wallet_id | uuid | No | — |
| transaction_type | transaction_kind | No | — |
| amount | numeric(18,0) | No | — |
| currency | text | No | 'IDR'::text |
| status | operation_status | No | 'pending'::operation_status |
| reference_number | text | No | ('STK-'::text \|\| (gen_random_uuid())::text) |
| idempotency_key | uuid | No | — |
| description | text | No | ''::text |
| failure_code | text | Yes | — |
| simulate_failure | boolean | No | false |
| created_at | timestamp with time zone | No | now() |
| completed_at | timestamp with time zone | Yes | — |
| settlement_mode | text | No | 'simulation'::text |

Constraints:

- `transactions_amount_check`: CHECK (((amount >= (1)::numeric) AND (amount <= (100000000)::numeric)))
- `transactions_amount_not_null`: NOT NULL amount
- `transactions_check`: CHECK (((status = ANY (ARRAY['pending'::operation_status, 'processing'::operation_status])) = (completed_at IS NULL)))
- `transactions_check1`: CHECK (((settlement_mode = ANY (ARRAY['simulation'::text, 'blockchain'::text])) AND ((settlement_mode = 'simulation'::text) OR (transaction_type = 'purchase'::transaction_kind))))
- `transactions_created_at_not_null`: NOT NULL created_at
- `transactions_currency_check`: CHECK ((currency = 'IDR'::text))
- `transactions_currency_not_null`: NOT NULL currency
- `transactions_description_not_null`: NOT NULL description
- `transactions_id_not_null`: NOT NULL id
- `transactions_idempotency_key_not_null`: NOT NULL idempotency_key
- `transactions_pkey`: PRIMARY KEY (id)
- `transactions_reference_number_key`: UNIQUE (reference_number)
- `transactions_reference_number_not_null`: NOT NULL reference_number
- `transactions_settlement_mode_not_null`: NOT NULL settlement_mode
- `transactions_simulate_failure_not_null`: NOT NULL simulate_failure
- `transactions_status_not_null`: NOT NULL status
- `transactions_transaction_type_not_null`: NOT NULL transaction_type
- `transactions_user_id_fkey`: FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE RESTRICT
- `transactions_user_id_idempotency_key_key`: UNIQUE (user_id, idempotency_key)
- `transactions_user_id_not_null`: NOT NULL user_id
- `transactions_wallet_id_fkey`: FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE RESTRICT
- `transactions_wallet_id_not_null`: NOT NULL wallet_id

Indexes:

- `transactions_pkey`: `CREATE UNIQUE INDEX transactions_pkey ON public.transactions USING btree (id)`
- `transactions_reference_number_key`: `CREATE UNIQUE INDEX transactions_reference_number_key ON public.transactions USING btree (reference_number)`
- `transactions_user_id_idempotency_key_key`: `CREATE UNIQUE INDEX transactions_user_id_idempotency_key_key ON public.transactions USING btree (user_id, idempotency_key)`
- `transactions_user_time_idx`: `CREATE INDEX transactions_user_time_idx ON public.transactions USING btree (user_id, created_at DESC, id)`
- `transactions_wallet_idx`: `CREATE INDEX transactions_wallet_idx ON public.transactions USING btree (wallet_id)`

## user_roles

| Column | PostgreSQL type | Nullable | Default / generation |
| --- | --- | --- | --- |
| user_id | uuid | No | — |
| role | app_role | No | 'investor'::app_role |
| created_at | timestamp with time zone | No | now() |

Constraints:

- `user_roles_created_at_not_null`: NOT NULL created_at
- `user_roles_pkey`: PRIMARY KEY (user_id)
- `user_roles_role_not_null`: NOT NULL role
- `user_roles_user_id_fkey`: FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE
- `user_roles_user_id_not_null`: NOT NULL user_id

Indexes:

- `user_roles_pkey`: `CREATE UNIQUE INDEX user_roles_pkey ON public.user_roles USING btree (user_id)`

## wallet_ledger

| Column | PostgreSQL type | Nullable | Default / generation |
| --- | --- | --- | --- |
| id | uuid | No | gen_random_uuid() |
| wallet_id | uuid | No | — |
| transaction_id | uuid | No | — |
| entry_type | text | No | — |
| amount | numeric(18,0) | No | — |
| balance_before | numeric(18,0) | No | — |
| balance_after | numeric(18,0) | No | — |
| description | text | No | — |
| created_at | timestamp with time zone | No | now() |

Constraints:

- `wallet_ledger_amount_check`: CHECK (((amount >= (1)::numeric) AND (amount <= (100000000)::numeric)))
- `wallet_ledger_amount_not_null`: NOT NULL amount
- `wallet_ledger_balance_after_check`: CHECK (((balance_after >= (0)::numeric) AND (balance_after <= (100000000)::numeric)))
- `wallet_ledger_balance_after_not_null`: NOT NULL balance_after
- `wallet_ledger_balance_before_check`: CHECK (((balance_before >= (0)::numeric) AND (balance_before <= (100000000)::numeric)))
- `wallet_ledger_balance_before_not_null`: NOT NULL balance_before
- `wallet_ledger_check`: CHECK ((balance_after = (balance_before +
CASE
    WHEN (entry_type = 'credit'::text) THEN amount
    ELSE (- amount)
END)))
- `wallet_ledger_created_at_not_null`: NOT NULL created_at
- `wallet_ledger_description_not_null`: NOT NULL description
- `wallet_ledger_entry_type_check`: CHECK ((entry_type = ANY (ARRAY['credit'::text, 'debit'::text])))
- `wallet_ledger_entry_type_not_null`: NOT NULL entry_type
- `wallet_ledger_id_not_null`: NOT NULL id
- `wallet_ledger_pkey`: PRIMARY KEY (id)
- `wallet_ledger_transaction_id_fkey`: FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE RESTRICT
- `wallet_ledger_transaction_id_key`: UNIQUE (transaction_id)
- `wallet_ledger_transaction_id_not_null`: NOT NULL transaction_id
- `wallet_ledger_wallet_id_fkey`: FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE RESTRICT
- `wallet_ledger_wallet_id_not_null`: NOT NULL wallet_id

Indexes:

- `ledger_wallet_time_idx`: `CREATE INDEX ledger_wallet_time_idx ON public.wallet_ledger USING btree (wallet_id, created_at DESC)`
- `wallet_ledger_pkey`: `CREATE UNIQUE INDEX wallet_ledger_pkey ON public.wallet_ledger USING btree (id)`
- `wallet_ledger_transaction_id_key`: `CREATE UNIQUE INDEX wallet_ledger_transaction_id_key ON public.wallet_ledger USING btree (transaction_id)`

## wallets

| Column | PostgreSQL type | Nullable | Default / generation |
| --- | --- | --- | --- |
| id | uuid | No | gen_random_uuid() |
| user_id | uuid | No | — |
| currency | text | No | 'IDR'::text |
| balance | numeric(18,0) | No | 0 |
| created_at | timestamp with time zone | No | now() |
| updated_at | timestamp with time zone | No | now() |

Constraints:

- `wallets_balance_check`: CHECK (((balance >= (0)::numeric) AND (balance <= (100000000)::numeric)))
- `wallets_balance_not_null`: NOT NULL balance
- `wallets_created_at_not_null`: NOT NULL created_at
- `wallets_currency_check`: CHECK ((currency = 'IDR'::text))
- `wallets_currency_not_null`: NOT NULL currency
- `wallets_id_not_null`: NOT NULL id
- `wallets_pkey`: PRIMARY KEY (id)
- `wallets_updated_at_not_null`: NOT NULL updated_at
- `wallets_user_id_currency_key`: UNIQUE (user_id, currency)
- `wallets_user_id_fkey`: FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE RESTRICT
- `wallets_user_id_not_null`: NOT NULL user_id

Indexes:

- `wallets_pkey`: `CREATE UNIQUE INDEX wallets_pkey ON public.wallets USING btree (id)`
- `wallets_user_id_currency_key`: `CREATE UNIQUE INDEX wallets_user_id_currency_key ON public.wallets USING btree (user_id, currency)`
- `wallets_user_idx`: `CREATE INDEX wallets_user_idx ON public.wallets USING btree (user_id)`

## Derived views

All views use `security_invoker=true` and therefore check underlying table grants and RLS.

### v_blockchain_balances

```sql
 SELECT user_id,
    chain_id,
    contract_address,
    wallet_address,
    symbol,
    (sum(micro_units))::text AS settled_micro_units
   FROM blockchain_allocations
  WHERE (status = 'confirmed'::text)
  GROUP BY user_id, chain_id, contract_address, wallet_address, symbol;
```

### v_equity_market_summary

```sql
 SELECT e.id,
    e.company_id,
    e.symbol,
    e.display_name,
    e.currency,
    e.current_price,
    e.previous_close,
    e.minimum_purchase_amount,
    e.shares_per_token,
    e.is_active,
    e.data_label,
    e.created_at,
    e.updated_at,
    c.name AS company_name,
    c.description AS company_description,
    s.name AS sector,
    round((((e.current_price - e.previous_close) / e.previous_close) * (100)::numeric), 2) AS daily_change_percent
   FROM ((equities e
     JOIN companies c ON ((c.id = e.company_id)))
     JOIN sectors s ON ((s.id = c.sector_id)));
```

### v_portfolio_holdings

```sql
 SELECT h.id,
    h.portfolio_id,
    h.equity_id,
    h.quantity,
    h.total_cost,
    h.average_purchase_price,
    h.created_at,
    h.updated_at,
    p.user_id,
    e.symbol,
    e.current_price,
    round((h.quantity * e.current_price)) AS market_value,
    (round((h.quantity * e.current_price)) - h.total_cost) AS unrealized_gain
   FROM ((holdings h
     JOIN portfolios p ON ((p.id = h.portfolio_id)))
     JOIN equities e ON ((e.id = h.equity_id)));
```

### v_portfolio_summary

```sql
 SELECT p.id AS portfolio_id,
    p.user_id,
    COALESCE(sum(round((h.quantity * e.current_price))), (0)::numeric) AS equity_value,
    COALESCE(sum(h.total_cost), (0)::numeric) AS acquisition_cost
   FROM ((portfolios p
     LEFT JOIN holdings h ON ((h.portfolio_id = p.id)))
     LEFT JOIN equities e ON ((e.id = h.equity_id)))
  GROUP BY p.id, p.user_id;
```

### v_wallet_balances

```sql
 SELECT w.user_id,
    w.currency,
    w.balance,
    COALESCE(t.amount, (0)::numeric) AS reserved_balance,
    (w.balance - COALESCE(t.amount, (0)::numeric)) AS available_balance
   FROM ((wallets w
     LEFT JOIN blockchain_allocations a ON (((a.wallet_id = w.id) AND (a.status = 'reserved'::text))))
     LEFT JOIN transactions t ON ((t.id = a.transaction_id)));
```
