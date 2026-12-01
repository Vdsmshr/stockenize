# Database ERD

Matches the three implemented migrations. IDs are UUID unless key is text. Multiple records are shown where allowed; user wallet uniqueness is by (user_id,currency), default portfolio by user_id, holdings by (portfolio_id,equity_id), and operations by (user_id,idempotency_key). All prices/history are explicitly simulated until a verified provider is integrated.

The diagram label auth_users denotes Supabase-managed auth.users, not an additional public application table.

```mermaid
erDiagram
  auth_users ||--o| profiles : initializes
  profiles ||--|| investor_profiles : preferences
  profiles ||--|| user_roles : assigned_role
  profiles ||--o{ wallets : owns
  profiles ||--|| portfolios : default_portfolio
  sectors ||--o{ companies : groups
  companies ||--|| equities : lists
  equities ||--o{ equity_price_history : samples
  portfolios ||--o{ holdings : contains
  equities ||--o{ holdings : valued_at
  profiles ||--o{ transactions : owns
  wallets ||--o{ transactions : settles
  transactions ||--o| orders : purchase
  equities ||--o{ orders : requests
  portfolios ||--o{ orders : allocates
  profiles ||--o{ orders : owns
  transactions ||--o| top_up_requests : funding
  profiles ||--o{ top_up_requests : owns
  wallets ||--o{ top_up_requests : credits
  payment_methods ||--o{ top_up_requests : selects
  transactions ||--o| wallet_ledger : applied_once
  wallets ||--o{ wallet_ledger : append_only_entries
  profiles { uuid id PK string full_name timestamptz created_at }
  investor_profiles { uuid id PK uuid user_id FK string risk_tolerance boolean onboarding_completed }
  user_roles { uuid user_id PK string role }
  wallets { uuid id PK uuid user_id FK numeric balance string currency }
  portfolios { uuid id PK uuid user_id FK string name }
  sectors { uuid id PK string name }
  companies { uuid id PK uuid sector_id FK string ticker }
  equities { uuid id PK uuid company_id FK string symbol numeric current_price numeric shares_per_token }
  equity_price_history { uuid id PK uuid equity_id FK numeric price boolean is_synthetic timestamptz recorded_at }
  holdings { uuid id PK uuid portfolio_id FK uuid equity_id FK numeric quantity numeric total_cost numeric average_purchase_price }
  transactions { uuid id PK uuid user_id FK uuid wallet_id FK uuid idempotency_key string status numeric amount }
  orders { uuid id PK uuid transaction_id FK uuid user_id FK uuid equity_id FK uuid portfolio_id FK numeric quantity numeric fee }
  top_up_requests { uuid id PK uuid transaction_id FK uuid user_id FK uuid wallet_id FK uuid payment_method_id FK numeric amount }
  wallet_ledger { uuid id PK uuid wallet_id FK uuid transaction_id FK numeric amount numeric balance_before numeric balance_after }
  payment_methods { uuid id PK string code boolean is_active }
  app_settings { string key PK json value string description }
```

app_settings is standalone configuration. Watchlists, notifications and Storage uploads are omitted because no implemented screen requires them. Full columns, exact types, foreign-key deletion behavior, checks and indexes are generated in [Database schema](DATABASE_SCHEMA.md).
