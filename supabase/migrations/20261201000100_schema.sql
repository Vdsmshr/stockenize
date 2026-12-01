-- Fresh install, PostgreSQL 15+. gen_random_uuid is built into PostgreSQL;
-- no optional extensions are required. Existing name conflicts abort installation.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create type public.app_role as enum ('investor', 'admin');
create type public.operation_status as enum ('pending', 'processing', 'completed', 'failed', 'cancelled');
create type public.transaction_kind as enum ('top_up', 'purchase', 'refund', 'adjustment');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'Investor' check (char_length(full_name) between 2 and 80),
  avatar_url text,
  phone_number text check (phone_number is null or char_length(phone_number) <= 30),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.investor_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  investor_type text not null default 'individual' check (investor_type in ('individual','corporate')),
  investment_experience text not null default 'beginner' check (investment_experience in ('beginner','experienced')),
  investment_goal text not null default 'learning' check (investment_goal in ('learning','growth','income')),
  risk_tolerance text not null default 'moderate' check (risk_tolerance in ('conservative','moderate','aggressive')),
  monthly_investment_budget numeric(18,0) not null default 0 check (monthly_investment_budget between 0 and 100000000),
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.user_roles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  role public.app_role not null default 'investor', created_at timestamptz not null default now()
);
create table public.sectors (
  id uuid primary key default gen_random_uuid(), name text not null unique, description text not null default '',
  created_at timestamptz not null default now()
);
create table public.companies (
  id uuid primary key default gen_random_uuid(), name text not null, ticker text not null unique,
  sector_id uuid not null references public.sectors(id) on delete restrict,
  description text not null default '', logo_url text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.equities (
  id uuid primary key default gen_random_uuid(), company_id uuid not null unique references public.companies(id) on delete restrict,
  symbol text not null unique check (symbol ~ '^[A-Z0-9]{1,12}$'), display_name text not null,
  currency text not null default 'IDR' check (currency = 'IDR'),
  current_price numeric(18,0) not null check (current_price between 1 and 100000000),
  previous_close numeric(18,0) not null check (previous_close between 1 and 100000000),
  minimum_purchase_amount numeric(18,0) not null default 10000 check (minimum_purchase_amount >= 10000),
  shares_per_token numeric(18,6) not null default 1 check (shares_per_token = 1),
  is_active boolean not null default true, data_label text not null default 'Simulated prices',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.equity_price_history (
  id uuid primary key default gen_random_uuid(), equity_id uuid not null references public.equities(id) on delete cascade,
  price numeric(18,2) not null check (price > 0 and price <> 'NaN'::numeric), recorded_at timestamptz not null,
  is_synthetic boolean not null default true, unique (equity_id, recorded_at)
);
create table public.wallets (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete restrict,
  currency text not null default 'IDR' check (currency = 'IDR'),
  balance numeric(18,0) not null default 0 check (balance between 0 and 100000000),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (user_id,currency)
);
create table public.portfolios (
  id uuid primary key default gen_random_uuid(), user_id uuid not null unique references public.profiles(id) on delete restrict,
  name text not null default 'My portfolio',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.holdings (
  id uuid primary key default gen_random_uuid(), portfolio_id uuid not null references public.portfolios(id) on delete restrict,
  equity_id uuid not null references public.equities(id) on delete restrict,
  quantity numeric(24,6) not null check (quantity > 0 and quantity <> 'NaN'::numeric), total_cost numeric(18,0) not null check (total_cost > 0 and total_cost <> 'NaN'::numeric),
  average_purchase_price numeric(24,6) generated always as (total_cost / quantity) stored,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (portfolio_id,equity_id)
);
create table public.payment_methods (
  id uuid primary key default gen_random_uuid(), code text not null unique, name text not null,
  provider text not null default 'Simulation', logo_url text, is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.app_settings (
  key text primary key, value jsonb not null, description text not null,
  updated_at timestamptz not null default now()
);
create table public.transactions (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete restrict,
  wallet_id uuid not null references public.wallets(id) on delete restrict,
  transaction_type public.transaction_kind not null,
  amount numeric(18,0) not null check (amount between 1 and 100000000), currency text not null default 'IDR' check (currency = 'IDR'),
  status public.operation_status not null default 'pending',
  reference_number text not null unique default ('STK-' || gen_random_uuid()::text),
  idempotency_key uuid not null, description text not null default '', failure_code text,
  simulate_failure boolean not null default false,
  created_at timestamptz not null default now(), completed_at timestamptz,
  unique(user_id,idempotency_key), check ((status in ('pending','processing')) = (completed_at is null))
);
create table public.orders (
  id uuid primary key default gen_random_uuid(), transaction_id uuid not null unique references public.transactions(id) on delete restrict,
  user_id uuid not null references public.profiles(id) on delete restrict,
  equity_id uuid not null references public.equities(id) on delete restrict,
  portfolio_id uuid not null references public.portfolios(id) on delete restrict,
  order_type text not null default 'buy' check (order_type = 'buy'),
  quantity numeric(24,6) not null check (quantity > 0 and quantity <> 'NaN'::numeric), unit_price numeric(18,0) not null check (unit_price between 1 and 100000000),
  subtotal numeric(18,0) not null check (subtotal between 10000 and 100000000),
  fee numeric(18,0) not null check (fee >= 0), total_amount numeric(18,0) not null check (total_amount = subtotal + fee),
  status public.operation_status not null default 'pending', idempotency_key uuid not null,
  created_at timestamptz not null default now(), completed_at timestamptz, unique(user_id,idempotency_key)
);
create table public.top_up_requests (
  id uuid primary key default gen_random_uuid(), transaction_id uuid not null unique references public.transactions(id) on delete restrict,
  user_id uuid not null references public.profiles(id) on delete restrict,
  wallet_id uuid not null references public.wallets(id) on delete restrict,
  payment_method_id uuid not null references public.payment_methods(id) on delete restrict,
  amount numeric(18,0) not null check (amount between 10000 and 100000000), fee numeric(18,0) not null default 0 check (fee = 0),
  status public.operation_status not null default 'pending', reference_number text not null unique,
  idempotency_key uuid not null, created_at timestamptz not null default now(), completed_at timestamptz,
  unique(user_id,idempotency_key)
);
create table public.wallet_ledger (
  id uuid primary key default gen_random_uuid(), wallet_id uuid not null references public.wallets(id) on delete restrict,
  transaction_id uuid not null unique references public.transactions(id) on delete restrict,
  entry_type text not null check (entry_type in ('credit','debit')),
  amount numeric(18,0) not null check (amount between 1 and 100000000), balance_before numeric(18,0) not null check (balance_before between 0 and 100000000),
  balance_after numeric(18,0) not null check (balance_after between 0 and 100000000), description text not null,
  created_at timestamptz not null default now(),
  check (balance_after = balance_before + case when entry_type = 'credit' then amount else -amount end)
);

create index companies_sector_idx on public.companies(sector_id);
create index history_equity_time_idx on public.equity_price_history(equity_id,recorded_at desc);
create index wallets_user_idx on public.wallets(user_id);
create index transactions_user_time_idx on public.transactions(user_id,created_at desc,id);
create index transactions_wallet_idx on public.transactions(wallet_id);
create index orders_user_idx on public.orders(user_id,created_at desc);
create index orders_equity_idx on public.orders(equity_id);
create index orders_portfolio_idx on public.orders(portfolio_id);
create index holdings_equity_idx on public.holdings(equity_id);
create index topup_user_idx on public.top_up_requests(user_id,created_at desc);
create index topup_wallet_idx on public.top_up_requests(wallet_id);
create index topup_method_idx on public.top_up_requests(payment_method_id);
create index ledger_wallet_time_idx on public.wallet_ledger(wallet_id,created_at desc);

create function private.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end; $$;
do $$ declare t text; begin
  foreach t in array array['profiles','investor_profiles','companies','equities','wallets','portfolios','holdings','app_settings'] loop
    execute format('create trigger touch_updated_at before update on public.%I for each row execute function private.touch_updated_at()',t);
  end loop;
end $$;

create function private.initialize_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- Deliberately ignore all user metadata, particularly roles and balances.
  insert into public.profiles(id) values(new.id);
  insert into public.user_roles(user_id,role) values(new.id,'investor');
  insert into public.investor_profiles(user_id) values(new.id);
  insert into public.wallets(user_id,balance) values(new.id,0);
  insert into public.portfolios(user_id) values(new.id);
  return new;
end; $$;
create trigger stockenize_initialize_user after insert on auth.users for each row execute function private.initialize_user();

-- Close any Supabase default table grants before this migration commits, even
-- if deployment pauses before the policy migration.
do $$ declare t text; begin
  foreach t in array array['profiles','investor_profiles','user_roles','sectors','companies','equities','equity_price_history','wallets','portfolios','holdings','payment_methods','app_settings','transactions','orders','top_up_requests','wallet_ledger'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from public,anon,authenticated',t);
  end loop;
end $$;
