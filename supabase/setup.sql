-- GENERATED: npm run db:bundle. Fresh install only; run this OR migrations, never both.
BEGIN;

-- 20261201000100_schema.sql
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


-- 20261201000200_security.sql
create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and exists(select 1 from public.user_roles where user_id = auth.uid() and role = 'admin');
$$;
do $$ declare t text; begin
  foreach t in array array['profiles','investor_profiles','user_roles','sectors','companies','equities','equity_price_history','wallets','portfolios','holdings','payment_methods','app_settings','transactions','orders','top_up_requests','wallet_ledger'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from public, anon, authenticated',t);
  end loop;
end $$;
grant usage on schema public to anon, authenticated;
revoke create on schema public from public, anon, authenticated;

-- No anonymous data is needed: the app's market is session-protected.
create policy profile_read on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy profile_update on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
grant select on public.profiles to authenticated;
grant update(full_name,avatar_url,phone_number) on public.profiles to authenticated;
create policy investor_read on public.investor_profiles for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy investor_update on public.investor_profiles for update to authenticated using(user_id = auth.uid()) with check(user_id = auth.uid());
grant select on public.investor_profiles to authenticated;
grant update(investor_type,investment_experience,investment_goal,risk_tolerance,monthly_investment_budget,onboarding_completed) on public.investor_profiles to authenticated;
create policy role_read on public.user_roles for select to authenticated using(user_id = auth.uid() or public.is_admin());
grant select on public.user_roles to authenticated;
do $$ declare t text; begin
  foreach t in array array['sectors','companies','equities','equity_price_history','payment_methods','app_settings'] loop
    execute format('create policy market_read on public.%I for select to authenticated using (true)',t);
    execute format('grant select on public.%I to authenticated',t);
  end loop;
  foreach t in array array['wallets','portfolios','transactions','orders','top_up_requests'] loop
    execute format('create policy own_read on public.%I for select to authenticated using (user_id = auth.uid() or public.is_admin())',t);
    execute format('grant select on public.%I to authenticated',t);
  end loop;
end $$;
create policy holding_read on public.holdings for select to authenticated using(exists(select 1 from public.portfolios p where p.id = portfolio_id and (p.user_id = auth.uid() or public.is_admin())));
create policy ledger_read on public.wallet_ledger for select to authenticated using(exists(select 1 from public.wallets w where w.id = wallet_id and (w.user_id = auth.uid() or public.is_admin())));
grant select on public.holdings, public.wallet_ledger to authenticated;

-- Administrative market writes require the DB-controlled admin role, never JWT metadata.
do $$ declare t text; begin
  foreach t in array array['sectors','companies','equities','equity_price_history','payment_methods','app_settings'] loop
    execute format('create policy admin_insert on public.%I for insert to authenticated with check (public.is_admin())',t);
    execute format('create policy admin_update on public.%I for update to authenticated using (public.is_admin()) with check (public.is_admin())',t);
    execute format('grant insert,update on public.%I to authenticated',t);
  end loop;
end $$;
-- Roles and financial records remain immutable even to browser admin sessions.
-- Role assignment requires a trusted SQL administrator outside the Data API.
revoke all on all functions in schema private from public,anon,authenticated;
revoke all on function public.is_admin() from public,anon;
grant execute on function public.is_admin() to authenticated;


-- 20261201000300_operations.sql
create function private.require_user() returns uuid language plpgsql stable set search_path = '' as $$
declare u uuid := auth.uid();
begin if u is null then raise exception using errcode='28000', message='AUTH_REQUIRED'; end if; return u; end; $$;

create function private.require_demo() returns void language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists(select 1 from public.app_settings where key='demo_enabled' and value='true'::jsonb) then
    raise exception using errcode='P0001', message='DEMO_DISABLED';
  end if;
end; $$;

create function public.quote_purchase(p_symbol text, p_amount numeric) returns jsonb
language plpgsql stable security invoker set search_path = '' as $$
declare e public.equities; r jsonb; f numeric; cap numeric; minimum numeric;
begin
  perform private.require_user();
  select * into e from public.equities where symbol=p_symbol and is_active;
  if not found then raise exception 'EQUITY_UNAVAILABLE'; end if;
  select value into r from public.app_settings where key='trading_rules';
  if r is null then raise exception 'CONFIGURATION_REQUIRED'; end if;
  cap := (r->>'wallet_cap')::numeric; minimum := greatest(e.minimum_purchase_amount,(r->>'minimum_amount')::numeric);
  if cap not between 10000 and 100000000 or (r->>'fee_bps')::numeric not between 0 and 1000 then raise exception 'INVALID_CONFIGURATION'; end if;
  if p_amount is null or p_amount::text in ('NaN','Infinity','-Infinity') or p_amount <> trunc(p_amount) or p_amount < minimum or p_amount > cap then raise exception 'INVALID_AMOUNT'; end if;
  f := ceil(p_amount * (r->>'fee_bps')::numeric / 10000);
  if p_amount+f > cap then raise exception 'AMOUNT_EXCEEDS_CAP'; end if;
  return jsonb_build_object('equity_id',e.id,'unit_price',e.current_price,'subtotal',p_amount,'fee',f,'total_amount',p_amount+f,'quantity',floor(p_amount/e.current_price*1000000)/1000000);
end; $$;

create function public.create_purchase_order(p_symbol text,p_amount numeric,p_idempotency_key uuid,p_simulate_failure boolean default false)
returns public.transactions language plpgsql security definer set search_path = '' as $$
declare u uuid := private.require_user(); w public.wallets; t public.transactions; o public.orders; q jsonb; pid uuid;
begin
  if p_idempotency_key is null then raise exception 'INVALID_IDEMPOTENCY_KEY'; end if;
  if not exists(select 1 from public.investor_profiles where user_id=u and onboarding_completed) then raise exception 'ONBOARDING_REQUIRED'; end if;
  select * into w from public.wallets where user_id=u and currency='IDR' for update;
  if not found then raise exception 'ACCOUNT_NOT_INITIALIZED'; end if;
  select * into t from public.transactions where user_id=u and idempotency_key=p_idempotency_key;
  if found then
    select * into o from public.orders where transaction_id=t.id;
    if t.transaction_type <> 'purchase' or o.subtotal is distinct from p_amount or t.simulate_failure is distinct from p_simulate_failure or not exists(select 1 from public.equities where id=o.equity_id and symbol=p_symbol) then raise exception 'IDEMPOTENCY_CONFLICT'; end if;
    return t;
  end if;
  if p_simulate_failure then perform private.require_demo(); end if;
  -- Lock the quote source against concurrent administrative price changes.
  perform 1 from public.equities where symbol=p_symbol for share;
  q := public.quote_purchase(p_symbol,p_amount);
  select id into pid from public.portfolios where user_id=u;
  if pid is null then raise exception 'ACCOUNT_NOT_INITIALIZED'; end if;
  insert into public.transactions(user_id,wallet_id,transaction_type,amount,idempotency_key,description,simulate_failure)
  values(u,w.id,'purchase',(q->>'total_amount')::numeric,p_idempotency_key,'Simulated buy '||p_symbol,p_simulate_failure) returning * into t;
  insert into public.orders(transaction_id,user_id,equity_id,portfolio_id,quantity,unit_price,subtotal,fee,total_amount,idempotency_key)
  values(t.id,u,(q->>'equity_id')::uuid,pid,(q->>'quantity')::numeric,(q->>'unit_price')::numeric,p_amount,(q->>'fee')::numeric,(q->>'total_amount')::numeric,p_idempotency_key);
  return t;
end; $$;

create function public.create_demo_top_up(p_amount numeric,p_payment_code text,p_idempotency_key uuid,p_simulate_failure boolean default false)
returns public.transactions language plpgsql security definer set search_path = '' as $$
declare u uuid := private.require_user(); w public.wallets; t public.transactions; req public.top_up_requests; mid uuid; cap numeric;
begin
  perform private.require_demo();
  if p_idempotency_key is null then raise exception 'INVALID_IDEMPOTENCY_KEY'; end if;
  if not exists(select 1 from public.investor_profiles where user_id=u and onboarding_completed) then raise exception 'ONBOARDING_REQUIRED'; end if;
  if p_amount is null or p_amount::text in ('NaN','Infinity','-Infinity') or p_amount <> trunc(p_amount) or p_amount not between 10000 and 100000000 then raise exception 'INVALID_AMOUNT'; end if;
  select id into mid from public.payment_methods where code=p_payment_code and is_active;
  if mid is null then raise exception 'PAYMENT_METHOD_UNAVAILABLE'; end if;
  select * into w from public.wallets where user_id=u and currency='IDR' for update;
  if not found then raise exception 'ACCOUNT_NOT_INITIALIZED'; end if;
  select * into t from public.transactions where user_id=u and idempotency_key=p_idempotency_key;
  if found then
    select * into req from public.top_up_requests where transaction_id=t.id;
    if t.transaction_type <> 'top_up' or req.amount <> p_amount or req.payment_method_id <> mid or t.simulate_failure is distinct from p_simulate_failure then raise exception 'IDEMPOTENCY_CONFLICT'; end if;
    return t;
  end if;
  select (value->>'wallet_cap')::numeric into cap from public.app_settings where key='trading_rules';
  if cap is null or w.balance+p_amount > cap then raise exception 'WALLET_CAP_EXCEEDED'; end if;
  insert into public.transactions(user_id,wallet_id,transaction_type,amount,idempotency_key,description,simulate_failure)
  values(u,w.id,'top_up',p_amount,p_idempotency_key,'Simulated wallet top-up',p_simulate_failure) returning * into t;
  insert into public.top_up_requests(transaction_id,user_id,wallet_id,payment_method_id,amount,reference_number,idempotency_key)
  values(t.id,u,w.id,mid,p_amount,t.reference_number,p_idempotency_key);
  return t;
end; $$;

create function public.execute_transaction(p_transaction_id uuid) returns public.transactions
language plpgsql security definer set search_path = '' as $$
declare u uuid := private.require_user(); t public.transactions; w public.wallets; o public.orders; req public.top_up_requests;
  failure text; cap numeric; current_quote jsonb; symbol text;
begin
  -- Always wallet then transaction: identical lock order across all money RPCs.
  select * into w from public.wallets where user_id=u and currency='IDR' for update;
  if not found then raise exception 'ACCOUNT_NOT_INITIALIZED'; end if;
  select * into t from public.transactions where id=p_transaction_id and user_id=u and wallet_id=w.id for update;
  if not found then raise exception 'TRANSACTION_UNAVAILABLE'; end if;
  if t.status not in ('pending','processing') then return t; end if;
  select (value->>'wallet_cap')::numeric into cap from public.app_settings where key='trading_rules';
  if cap is null then raise exception 'CONFIGURATION_REQUIRED'; end if;
  if t.simulate_failure then perform private.require_demo(); failure := 'SIMULATED_FAILURE'; end if;
  if t.transaction_type='purchase' then
    select * into o from public.orders where transaction_id=t.id and user_id=u for update;
    if not found or not exists(select 1 from public.portfolios where id=o.portfolio_id and user_id=u) then raise exception 'ORDER_UNAVAILABLE'; end if;
    select e.symbol into symbol from public.equities e where e.id=o.equity_id and e.is_active for share;
    if symbol is null then failure := 'EQUITY_UNAVAILABLE';
    else
      current_quote := public.quote_purchase(symbol,o.subtotal);
      if (current_quote->>'unit_price')::numeric <> o.unit_price or (current_quote->>'fee')::numeric <> o.fee then failure := 'QUOTE_CHANGED'; end if;
    end if;
    if w.balance < t.amount then failure := 'INSUFFICIENT_BALANCE'; end if;
  elsif t.transaction_type='top_up' then
    perform private.require_demo();
    select * into req from public.top_up_requests where transaction_id=t.id and user_id=u for update;
    if not found then raise exception 'TOP_UP_UNAVAILABLE'; end if;
    if not exists(select 1 from public.payment_methods where id=req.payment_method_id and is_active) then failure := 'PAYMENT_METHOD_UNAVAILABLE'; end if;
    if w.balance+t.amount > cap then failure := 'WALLET_CAP_EXCEEDED'; end if;
  else raise exception 'UNSUPPORTED_OPERATION'; end if;

  if failure is not null then
    update public.transactions set status='failed',failure_code=failure,completed_at=now() where id=t.id returning * into t;
    update public.orders set status='failed',completed_at=now() where transaction_id=t.id;
    update public.top_up_requests set status='failed',completed_at=now() where transaction_id=t.id;
    return t;
  end if;
  update public.transactions set status='processing' where id=t.id;
  if t.transaction_type='purchase' then
    update public.wallets set balance=balance-t.amount where id=w.id;
    insert into public.holdings(portfolio_id,equity_id,quantity,total_cost)
    values(o.portfolio_id,o.equity_id,o.quantity,o.subtotal)
    on conflict(portfolio_id,equity_id) do update set quantity=public.holdings.quantity+excluded.quantity,total_cost=public.holdings.total_cost+excluded.total_cost;
    insert into public.wallet_ledger(wallet_id,transaction_id,entry_type,amount,balance_before,balance_after,description)
    values(w.id,t.id,'debit',t.amount,w.balance,w.balance-t.amount,t.description);
    update public.orders set status='completed',completed_at=now() where transaction_id=t.id;
  else
    update public.wallets set balance=balance+t.amount where id=w.id;
    insert into public.wallet_ledger(wallet_id,transaction_id,entry_type,amount,balance_before,balance_after,description)
    values(w.id,t.id,'credit',t.amount,w.balance,w.balance+t.amount,t.description);
    update public.top_up_requests set status='completed',completed_at=now() where transaction_id=t.id;
  end if;
  update public.transactions set status='completed',completed_at=now() where id=t.id returning * into t;
  return t;
  -- Unexpected exceptions are deliberately not swallowed: PostgreSQL rolls back
  -- every financial mutation, including errors occurring after wallet debit.
end; $$;

-- Security-invoker portfolio valuation: underlying ownership policies still apply.
create view public.v_portfolio_holdings with (security_invoker=true) as
select h.*,p.user_id,e.symbol,e.current_price,round(h.quantity*e.current_price) as market_value,
  round(h.quantity*e.current_price)-h.total_cost as unrealized_gain
from public.holdings h join public.portfolios p on p.id=h.portfolio_id join public.equities e on e.id=h.equity_id;
create view public.v_equity_market_summary with (security_invoker=true) as
select e.*,c.name as company_name,c.description as company_description,s.name as sector,
  round((e.current_price-e.previous_close)/e.previous_close*100,2) as daily_change_percent
from public.equities e join public.companies c on c.id=e.company_id join public.sectors s on s.id=c.sector_id;
create view public.v_portfolio_summary with (security_invoker=true) as
select p.id as portfolio_id,p.user_id,coalesce(sum(round(h.quantity*e.current_price)),0) as equity_value,
  coalesce(sum(h.total_cost),0) as acquisition_cost
from public.portfolios p left join public.holdings h on h.portfolio_id=p.id left join public.equities e on e.id=h.equity_id group by p.id,p.user_id;

revoke all on function public.quote_purchase(text,numeric),public.create_purchase_order(text,numeric,uuid,boolean),public.create_demo_top_up(numeric,text,uuid,boolean),public.execute_transaction(uuid) from public,anon;
grant execute on function public.quote_purchase(text,numeric),public.create_purchase_order(text,numeric,uuid,boolean),public.create_demo_top_up(numeric,text,uuid,boolean),public.execute_transaction(uuid) to authenticated;
-- The invoker quote needs only this harmless auth check, not private money helpers.
grant usage on schema private to authenticated;
revoke all on function private.require_user() from public,anon;
grant execute on function private.require_user() to authenticated;
revoke all on function private.require_demo() from public,anon,authenticated;
revoke all on public.v_portfolio_holdings,public.v_equity_market_summary,public.v_portfolio_summary from public,anon,authenticated;
grant select on public.v_portfolio_holdings,public.v_equity_market_summary,public.v_portfolio_summary to authenticated;


-- 20261219000100_blockchain.sql
alter table public.transactions add column settlement_mode text not null default 'simulation'
  check (settlement_mode in ('simulation','blockchain') and (settlement_mode='simulation' or transaction_type='purchase'));

insert into public.app_settings(key,value,description)
values ('blockchain_enabled','false','Require test-chain settlement for new simulated purchases')
on conflict (key) do nothing;

create table public.blockchain_allocations (
  transaction_id uuid primary key references public.transactions(id) on delete restrict,
  user_id uuid not null references public.profiles(id) on delete restrict,
  wallet_id uuid not null references public.wallets(id) on delete restrict,
  chain_id integer not null check (chain_id in (31337,11155111)),
  contract_address text not null check (contract_address ~ '^0x[0-9a-f]{40}$'),
  wallet_address text not null check (wallet_address ~ '^0x[0-9a-f]{40}$'),
  symbol text not null check (symbol ~ '^[A-Z0-9]{1,12}$'),
  micro_units bigint not null check (micro_units > 0),
  deadline bigint not null check (deadline > 0),
  status text not null default 'reserved' check (status in ('reserved','confirmed','expired')),
  tx_hash text check (tx_hash ~ '^0x[0-9a-f]{64}$'),
  block_number bigint check (block_number > 0),
  unique (chain_id,contract_address,tx_hash),
  check ((status='confirmed' and tx_hash is not null and block_number is not null)
    or (status<>'confirmed' and tx_hash is null and block_number is null))
);
create unique index blockchain_one_reservation on public.blockchain_allocations(wallet_id) where status='reserved';
create index blockchain_allocations_user on public.blockchain_allocations(user_id);
alter table public.blockchain_allocations enable row level security;
revoke all on public.blockchain_allocations from public,anon,authenticated;
grant select on public.blockchain_allocations to authenticated;
create policy blockchain_allocations_owner on public.blockchain_allocations for select to authenticated using ((select auth.uid())=user_id);

create view public.v_wallet_balances with (security_invoker=true) as
select w.user_id,w.currency,w.balance,coalesce(t.amount,0) as reserved_balance,
  w.balance-coalesce(t.amount,0) as available_balance
from public.wallets w left join public.blockchain_allocations a on a.wallet_id=w.id and a.status='reserved'
left join public.transactions t on t.id=a.transaction_id;

create view public.v_blockchain_balances with (security_invoker=true) as
select user_id,chain_id,contract_address,wallet_address,symbol,sum(micro_units)::text as settled_micro_units
from public.blockchain_allocations where status='confirmed'
group by user_id,chain_id,contract_address,wallet_address,symbol;
revoke all on public.v_wallet_balances,public.v_blockchain_balances from public,anon,authenticated;
grant select on public.v_wallet_balances,public.v_blockchain_balances to authenticated;

create table private.blockchain_wallet_owners (
  chain_id integer not null,
  contract_address text not null,
  wallet_address text not null,
  user_id uuid not null references public.profiles(id) on delete restrict,
  primary key(chain_id,contract_address,wallet_address)
);

create function private.set_purchase_mode() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.transaction_type='purchase' and exists(
    select 1 from public.app_settings where key='blockchain_enabled' and value='true'::jsonb
  ) then
    if new.simulate_failure then raise exception 'BLOCKCHAIN_REQUIRED'; end if;
    new.settlement_mode := 'blockchain';
  end if;
  return new;
end; $$;
revoke all on function private.set_purchase_mode() from public,anon,authenticated;
create trigger set_purchase_mode before insert on public.transactions
  for each row execute function private.set_purchase_mode();

create function private.purchase_quote(p_symbol text, p_amount numeric) returns jsonb
language plpgsql stable security invoker set search_path = '' as $$
declare e public.equities; r jsonb; f numeric; cap numeric; minimum numeric;
begin
  select * into e from public.equities where symbol=p_symbol and is_active;
  if not found then raise exception 'EQUITY_UNAVAILABLE'; end if;
  select value into r from public.app_settings where key='trading_rules';
  if r is null then raise exception 'CONFIGURATION_REQUIRED'; end if;
  cap := (r->>'wallet_cap')::numeric; minimum := greatest(e.minimum_purchase_amount,(r->>'minimum_amount')::numeric);
  if cap not between 10000 and 100000000 or (r->>'fee_bps')::numeric not between 0 and 1000 then raise exception 'INVALID_CONFIGURATION'; end if;
  if p_amount is null or p_amount::text in ('NaN','Infinity','-Infinity') or p_amount <> trunc(p_amount) or p_amount < minimum or p_amount > cap then raise exception 'INVALID_AMOUNT'; end if;
  f := ceil(p_amount * (r->>'fee_bps')::numeric / 10000);
  if p_amount+f > cap then raise exception 'AMOUNT_EXCEEDS_CAP'; end if;
  return jsonb_build_object('equity_id',e.id,'unit_price',e.current_price,'subtotal',p_amount,'fee',f,'total_amount',p_amount+f,'quantity',div(p_amount*1000000,e.current_price)/1000000);
end; $$;

create or replace function public.quote_purchase(p_symbol text,p_amount numeric) returns jsonb
language plpgsql stable security invoker set search_path = '' as $$
begin
  perform private.require_user();
  return private.purchase_quote(p_symbol,p_amount);
end; $$;
revoke all on function private.purchase_quote(text,numeric) from public,anon;
grant execute on function private.purchase_quote(text,numeric) to authenticated;

create function public.create_reviewed_purchase_order(p_symbol text,p_amount numeric,p_idempotency_key uuid,
  p_simulate_failure boolean,p_price numeric,p_fee numeric)
returns public.transactions language plpgsql security definer set search_path = '' as $$
declare t public.transactions;
begin
  t := public.create_purchase_order(p_symbol,p_amount,p_idempotency_key,p_simulate_failure);
  if not exists(select 1 from public.orders where transaction_id=t.id and unit_price=p_price and fee=p_fee) then
    raise exception 'QUOTE_CHANGED';
  end if;
  return t;
end; $$;
revoke all on function public.create_reviewed_purchase_order(text,numeric,uuid,boolean,numeric,numeric) from public,anon;
grant execute on function public.create_reviewed_purchase_order(text,numeric,uuid,boolean,numeric,numeric) to authenticated;

create function private.settle_transaction(p_transaction_id uuid, u uuid, mode text) returns public.transactions
language plpgsql security definer set search_path = '' as $$
declare t public.transactions; w public.wallets; o public.orders; req public.top_up_requests;
  failure text; cap numeric; current_quote jsonb; symbol text;
begin
  -- Always wallet then transaction: identical lock order across all money RPCs.
  select * into w from public.wallets where user_id=u and currency='IDR' for update;
  if not found then raise exception 'ACCOUNT_NOT_INITIALIZED'; end if;
  select * into t from public.transactions where id=p_transaction_id and user_id=u and wallet_id=w.id for update;
  if not found then raise exception 'TRANSACTION_UNAVAILABLE'; end if;
  if t.status not in ('pending','processing') then return t; end if;
  if t.settlement_mode='blockchain' and mode='simulation' then raise exception 'BLOCKCHAIN_REQUIRED'; end if;
  if mode<>'simulation' and t.settlement_mode<>'blockchain' then raise exception 'TRANSACTION_UNAVAILABLE'; end if;
  select (value->>'wallet_cap')::numeric into cap from public.app_settings where key='trading_rules';
  if cap is null then raise exception 'CONFIGURATION_REQUIRED'; end if;
  if t.simulate_failure then perform private.require_demo(); failure := 'SIMULATED_FAILURE'; end if;
  if t.transaction_type='purchase' then
    select * into o from public.orders where transaction_id=t.id and user_id=u for update;
    if not found or not exists(select 1 from public.portfolios where id=o.portfolio_id and user_id=u) then raise exception 'ORDER_UNAVAILABLE'; end if;
    if mode<>'confirm' then
      select e.symbol into symbol from public.equities e where e.id=o.equity_id and e.is_active for share;
      if symbol is null then failure := 'EQUITY_UNAVAILABLE';
      else
        begin
          current_quote := private.purchase_quote(symbol,o.subtotal);
          if (current_quote->>'unit_price')::numeric <> o.unit_price or (current_quote->>'fee')::numeric <> o.fee then failure := 'QUOTE_CHANGED'; end if;
        exception when raise_exception then
          if sqlerrm not in ('INVALID_AMOUNT','AMOUNT_EXCEEDS_CAP') then raise; end if;
          failure := 'QUOTE_CHANGED';
        end;
      end if;
      if exists(select 1 from public.blockchain_allocations where wallet_id=w.id and status='reserved' and transaction_id<>t.id) then
        raise exception 'PENDING_BLOCKCHAIN_PURCHASE';
      end if;
      if w.balance < t.amount then failure := 'INSUFFICIENT_BALANCE'; end if;
    elsif w.balance < t.amount then raise exception 'RESERVATION_INCONSISTENT'; end if;
  elsif t.transaction_type='top_up' then
    perform private.require_demo();
    select * into req from public.top_up_requests where transaction_id=t.id and user_id=u for update;
    if not found then raise exception 'TOP_UP_UNAVAILABLE'; end if;
    if not exists(select 1 from public.payment_methods where id=req.payment_method_id and is_active) then failure := 'PAYMENT_METHOD_UNAVAILABLE'; end if;
    if w.balance+t.amount > cap then failure := 'WALLET_CAP_EXCEEDED'; end if;
  else raise exception 'UNSUPPORTED_OPERATION'; end if;

  if failure is not null then
    update public.transactions set status='failed',failure_code=failure,completed_at=now() where id=t.id returning * into t;
    update public.orders set status='failed',completed_at=now() where transaction_id=t.id;
    update public.top_up_requests set status='failed',completed_at=now() where transaction_id=t.id;
    return t;
  end if;
  update public.transactions set status='processing' where id=t.id returning * into t;
  if mode='reserve' then return t; end if;
  if t.transaction_type='purchase' then
    update public.wallets set balance=balance-t.amount where id=w.id;
    insert into public.holdings(portfolio_id,equity_id,quantity,total_cost)
    values(o.portfolio_id,o.equity_id,o.quantity,o.subtotal)
    on conflict(portfolio_id,equity_id) do update set quantity=public.holdings.quantity+excluded.quantity,total_cost=public.holdings.total_cost+excluded.total_cost;
    insert into public.wallet_ledger(wallet_id,transaction_id,entry_type,amount,balance_before,balance_after,description)
    values(w.id,t.id,'debit',t.amount,w.balance,w.balance-t.amount,t.description);
    update public.orders set status='completed',completed_at=now() where transaction_id=t.id;
  else
    update public.wallets set balance=balance+t.amount where id=w.id;
    insert into public.wallet_ledger(wallet_id,transaction_id,entry_type,amount,balance_before,balance_after,description)
    values(w.id,t.id,'credit',t.amount,w.balance,w.balance+t.amount,t.description);
    update public.top_up_requests set status='completed',completed_at=now() where transaction_id=t.id;
  end if;
  update public.transactions set status='completed',completed_at=now() where id=t.id returning * into t;
  return t;
  -- Unexpected exceptions are deliberately not swallowed: PostgreSQL rolls back
  -- every financial mutation, including errors occurring after wallet debit.
end; $$;
revoke all on function private.settle_transaction(uuid,uuid,text) from public,anon,authenticated;

create or replace function public.execute_transaction(p_transaction_id uuid) returns public.transactions
language sql security definer set search_path = '' as $$
  select private.settle_transaction(p_transaction_id,private.require_user(),'simulation');
$$;

create function public.reserve_blockchain_purchase(p_user_id uuid,p_transaction_id uuid,p_chain_id integer,
  p_contract text,p_wallet text,p_deadline bigint)
returns public.transactions language plpgsql security definer set search_path = '' as $$
declare t public.transactions; w public.wallets; a public.blockchain_allocations;
begin
  select * into w from public.wallets where user_id=p_user_id and currency='IDR' for update;
  if not found then raise exception 'ACCOUNT_NOT_INITIALIZED'; end if;
  select * into t from public.transactions where id=p_transaction_id and user_id=p_user_id and wallet_id=w.id for update;
  if not found or t.settlement_mode<>'blockchain' then raise exception 'TRANSACTION_UNAVAILABLE'; end if;
  if t.status not in ('pending','processing') then return t; end if;
  select * into a from public.blockchain_allocations where transaction_id=t.id;
  if found then
    if (a.chain_id,a.contract_address,a.wallet_address) is distinct from (p_chain_id,p_contract,p_wallet) then
      raise exception 'BLOCKCHAIN_WALLET_MISMATCH';
    end if;
    return t;
  end if;
  if p_deadline not between extract(epoch from now())::bigint and extract(epoch from now())::bigint+3600 then
    raise exception 'INVALID_ALLOCATION_DEADLINE';
  end if;
  t := private.settle_transaction(t.id,p_user_id,'reserve');
  if t.status='processing' then
    insert into private.blockchain_wallet_owners(chain_id,contract_address,wallet_address,user_id)
    values(p_chain_id,p_contract,p_wallet,p_user_id) on conflict do nothing;
    if not exists(select 1 from private.blockchain_wallet_owners
      where chain_id=p_chain_id and contract_address=p_contract and wallet_address=p_wallet and user_id=p_user_id) then
      raise exception 'BLOCKCHAIN_WALLET_ALREADY_LINKED';
    end if;
    insert into public.blockchain_allocations(transaction_id,user_id,wallet_id,chain_id,contract_address,wallet_address,symbol,micro_units,deadline)
    select t.id,p_user_id,w.id,p_chain_id,p_contract,p_wallet,e.symbol,(o.quantity*1000000)::bigint,p_deadline
    from public.orders o join public.equities e on e.id=o.equity_id where o.transaction_id=t.id;
  end if;
  return t;
end; $$;

create function public.finish_blockchain_purchase(p_user_id uuid,p_transaction_id uuid,p_tx_hash text default null,p_block_number bigint default null)
returns public.transactions language plpgsql security definer set search_path = '' as $$
declare t public.transactions; w public.wallets; a public.blockchain_allocations;
begin
  select * into w from public.wallets where user_id=p_user_id and currency='IDR' for update;
  if not found then raise exception 'ACCOUNT_NOT_INITIALIZED'; end if;
  select * into t from public.transactions where id=p_transaction_id and user_id=p_user_id and wallet_id=w.id for update;
  if not found or t.settlement_mode<>'blockchain' then raise exception 'TRANSACTION_UNAVAILABLE'; end if;
  if t.status not in ('pending','processing') then return t; end if;
  select * into a from public.blockchain_allocations where transaction_id=t.id for update;
  if not found or a.status<>'reserved' or t.status<>'processing' then raise exception 'RESERVATION_INCONSISTENT'; end if;
  if p_tx_hash is null and p_block_number is null then
    if extract(epoch from now())<=a.deadline then raise exception 'INVALID_ALLOCATION_DEADLINE'; end if;
    update public.blockchain_allocations set status='expired' where transaction_id=t.id;
    update public.orders set status='failed',completed_at=now() where transaction_id=t.id;
    update public.transactions set status='failed',failure_code='ALLOCATION_EXPIRED',completed_at=now()
    where id=t.id returning * into t;
    return t;
  end if;
  update public.blockchain_allocations set status='confirmed',tx_hash=p_tx_hash,block_number=p_block_number where transaction_id=t.id;
  return private.settle_transaction(t.id,p_user_id,'confirm');
end; $$;

revoke all on function public.reserve_blockchain_purchase(uuid,uuid,integer,text,text,bigint),
  public.finish_blockchain_purchase(uuid,uuid,text,bigint) from public,anon,authenticated;
grant execute on function public.reserve_blockchain_purchase(uuid,uuid,integer,text,text,bigint),
  public.finish_blockchain_purchase(uuid,uuid,text,bigint) to service_role;


-- 20261220000100_profile_avatars.sql
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-avatars', 'profile-avatars', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy profile_avatar_own_object on storage.objects
for all to authenticated
using (
  bucket_id = 'profile-avatars' and name = (select auth.uid())::text || '/avatar'
)
with check (
  bucket_id = 'profile-avatars' and name = (select auth.uid())::text || '/avatar'
);


-- 20261220000200_profile_preferences.sql
alter table public.investor_profiles
add column tutorial_completed_at timestamptz;

grant update (tutorial_completed_at) on public.investor_profiles to authenticated;

create function public.update_investor_profile(
  p_name text, p_investor_type text, p_risk_tolerance text, p_onboarding_completed boolean
) returns void
language plpgsql security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
begin
  if v_user_id is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  update public.profiles set full_name = pg_catalog.btrim(p_name) where id = v_user_id;
  if not found then
    raise exception 'ACCOUNT_NOT_INITIALIZED';
  end if;

  update public.investor_profiles
  set investor_type = p_investor_type, risk_tolerance = p_risk_tolerance,
      onboarding_completed = onboarding_completed or p_onboarding_completed
  where user_id = v_user_id;
  if not found then
    raise exception 'ACCOUNT_NOT_INITIALIZED';
  end if;
end;
$$;

revoke all on function public.update_investor_profile(text,text,text,boolean) from public, anon;
grant execute on function public.update_investor_profile(text,text,text,boolean) to authenticated;


-- 20261220000300_issuer_settlement.sql
alter table public.blockchain_allocations add column submitted_tx_hash text
  check (submitted_tx_hash ~ '^0x[0-9a-f]{64}$');
alter table public.blockchain_allocations add column next_reconcile_at timestamptz not null default now();
create index blockchain_reconcile_due on public.blockchain_allocations(chain_id,contract_address,next_reconcile_at)
  where status='reserved';

create table private.blockchain_challenges (
  transaction_id uuid primary key references public.transactions(id) on delete cascade,
  nonce uuid not null,
  expires_at bigint not null
);
alter table private.blockchain_challenges enable row level security;

create table private.blockchain_issuer_leases (
  chain_id integer not null check (chain_id in (31337,11155111)),
  issuer text not null check (issuer ~ '^0x[0-9a-f]{40}$'),
  lease uuid not null,
  expires_at timestamptz not null,
  primary key (chain_id,issuer)
);
alter table private.blockchain_issuer_leases enable row level security;

create function public.create_blockchain_challenge(p_user_id uuid,p_transaction_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare n uuid := gen_random_uuid(); expiry bigint := extract(epoch from clock_timestamp())::bigint+300;
begin
  if not exists(select 1 from public.transactions where id=p_transaction_id and user_id=p_user_id
    and settlement_mode='blockchain' and status in ('pending','processing')) then
    raise exception 'TRANSACTION_UNAVAILABLE';
  end if;
  insert into private.blockchain_challenges as c(transaction_id,nonce,expires_at)
    values(p_transaction_id,n,expiry)
    on conflict(transaction_id) do update set nonce=excluded.nonce,expires_at=excluded.expires_at
      where c.expires_at<=expiry-3;
  if not found then raise exception 'CHALLENGE_RATE_LIMIT'; end if;
  return jsonb_build_object('nonce',n,'expires',expiry);
end; $$;

create function public.reserve_issuer_purchase(p_user_id uuid,p_transaction_id uuid,p_chain_id integer,
  p_contract text,p_wallet text,p_deadline bigint,p_nonce uuid,p_expires bigint)
returns public.transactions language plpgsql security definer set search_path = '' as $$
begin
  delete from private.blockchain_challenges c
    using public.transactions t
    where c.transaction_id=p_transaction_id and t.id=c.transaction_id and t.user_id=p_user_id
      and c.nonce=p_nonce and c.expires_at=p_expires and c.expires_at>extract(epoch from clock_timestamp());
  if not found then raise exception 'INVALID_BLOCKCHAIN_CHALLENGE'; end if;
  return public.reserve_blockchain_purchase(p_user_id,p_transaction_id,p_chain_id,p_contract,p_wallet,p_deadline);
end; $$;

create function public.claim_blockchain_issuer(p_chain_id integer,p_issuer text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare claimed uuid := gen_random_uuid();
begin
  insert into private.blockchain_issuer_leases as l(chain_id,issuer,lease,expires_at)
    values(p_chain_id,p_issuer,claimed,clock_timestamp()+interval '60 seconds')
    on conflict(chain_id,issuer) do update set lease=excluded.lease,expires_at=excluded.expires_at
      where l.expires_at<=clock_timestamp();
  if not found then return null; end if;
  return claimed;
end; $$;

create function public.record_issuer_submission(p_user_id uuid,p_transaction_id uuid,p_hash text,p_issuer text,p_lease uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare chain integer;
begin
  update public.blockchain_allocations set submitted_tx_hash=p_hash where transaction_id=p_transaction_id
    and user_id=p_user_id and status='reserved' and submitted_tx_hash is null returning chain_id into chain;
  if not found then raise exception 'ALLOCATION_UNAVAILABLE'; end if;
  update private.blockchain_issuer_leases set expires_at=clock_timestamp()+interval '5 seconds'
    where chain_id=chain and issuer=p_issuer and lease=p_lease;
end; $$;

create function public.claim_blockchain_reconciliation(p_chain_id integer,p_contract text)
returns setof public.blockchain_allocations language sql security definer set search_path = '' as $$
  with due as (
    select transaction_id from public.blockchain_allocations where chain_id=p_chain_id and contract_address=p_contract
      and status='reserved' and next_reconcile_at<=clock_timestamp()
    order by next_reconcile_at,transaction_id limit 5 for update skip locked
  )
  update public.blockchain_allocations a set next_reconcile_at=clock_timestamp()+interval '1 minute'
    from due where a.transaction_id=due.transaction_id returning a.*;
$$;

revoke all on function public.create_blockchain_challenge(uuid,uuid),
  public.reserve_issuer_purchase(uuid,uuid,integer,text,text,bigint,uuid,bigint),
  public.claim_blockchain_issuer(integer,text),public.record_issuer_submission(uuid,uuid,text,text,uuid),
  public.claim_blockchain_reconciliation(integer,text)
  from public,anon,authenticated;
grant execute on function public.create_blockchain_challenge(uuid,uuid),
  public.reserve_issuer_purchase(uuid,uuid,integer,text,text,bigint,uuid,bigint),
  public.claim_blockchain_issuer(integer,text),public.record_issuer_submission(uuid,uuid,text,text,uuid),
  public.claim_blockchain_reconciliation(integer,text)
  to service_role;

-- Reference data
-- Reference data only. Reruns never overwrite prices, settings or user accounts.
insert into public.sectors(name,description) values
 ('Banking','Banking & Finance'),('Technology','Technology & Platform'),('Infrastructure','Telecommunication')
on conflict(name) do nothing;
insert into public.companies(ticker,name,sector_id,description)
select v.ticker,v.name,s.id,'Demonstration company reference; no live market connection.' from (values
 ('BBCA','PT Bank Central Asia Tbk','Banking'),('BBRI','PT Bank Rakyat Indonesia (Persero) Tbk','Banking'),
 ('TLKM','PT Telkom Indonesia Tbk','Infrastructure'),('GOTO','PT GoTo Gojek Tokopedia Tbk','Technology')) as v(ticker,name,sector)
join public.sectors s on s.name=v.sector on conflict(ticker) do nothing;
insert into public.equities(company_id,symbol,display_name,current_price,previous_close)
select c.id,v.symbol,v.name,v.price,v.previous from (values
 ('BBCA','Bank Central Asia',8750,8643),('BBRI','Bank Rakyat Indonesia',4120,4086),
 ('TLKM','Telkom Indonesia',2950,2959),('GOTO','GoTo Gojek Tokopedia',50,49)) as v(symbol,name,price,previous)
join public.companies c on c.ticker=v.symbol on conflict(symbol) do nothing;
insert into public.equity_price_history(equity_id,price,recorded_at,is_synthetic)
select e.id,e.current_price * v.factor,'2026-11-24 00:00:00+00'::timestamptz+v.day*interval '1 day',true
from public.equities e cross join (values (0,0.98),(1,0.983),(2,0.99),(3,0.987),(4,0.995),(5,0.993),(6,1.0)) as v(day,factor)
on conflict(equity_id,recorded_at) do nothing;
insert into public.payment_methods(code,name) values ('bca-va','BCA Virtual Account'),('mandiri-va','Mandiri Virtual Account'),('manual-transfer','Bank transfer') on conflict(code) do nothing;
insert into public.app_settings(key,value,description) values
 ('demo_enabled','false','Explicit opt-in required by SQL administrator. Never enable with real-money wallets.'),
 ('trading_rules','{"fee_bps":50,"minimum_amount":10000,"wallet_cap":100000000}','Integer IDR, one token per share, six-decimal quantity precision.'),
 ('market_label','"Simulated prices and synthetic chart samples"','No verified live market provider.')
on conflict(key) do nothing;

COMMIT;
