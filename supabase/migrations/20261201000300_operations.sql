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
