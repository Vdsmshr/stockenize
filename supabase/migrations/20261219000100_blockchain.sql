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
