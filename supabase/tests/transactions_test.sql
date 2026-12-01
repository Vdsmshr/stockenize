begin;
insert into auth.users(id) values('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002');
update public.app_settings set value='true' where key='demo_enabled';
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',true);
update public.investor_profiles set onboarding_completed=true;
do $$ declare t public.transactions; k uuid:=gen_random_uuid(); begin
  assert (public.quote_purchase('BBCA',100000)->>'quantity')::numeric=11.428571;
  assert (public.quote_purchase('BBCA',100001)->>'fee')::numeric=501;
  t:=public.create_purchase_order('BBCA',100000,k);
  assert (public.create_purchase_order('BBCA',100000,k)).id=t.id;
  begin perform public.create_purchase_order('BBCA',null,k); raise exception 'Null replay payload accepted'; exception when raise_exception then if sqlerrm<>'IDEMPOTENCY_CONFLICT' then raise; end if; end;
  t:=public.execute_transaction(t.id);
  assert t.status='failed' and t.failure_code='INSUFFICIENT_BALANCE';
  assert (select balance=0 from public.wallets);
  assert (select count(*) from public.holdings)=0;
  t:=public.create_demo_top_up(500000,'bca-va',gen_random_uuid()); perform public.execute_transaction(t.id);
  t:=public.create_purchase_order('BBCA',100000,gen_random_uuid()); perform public.execute_transaction(t.id); perform public.execute_transaction(t.id);
  assert (select balance=399500 from public.wallets);
  assert (select quantity=11.428571 and total_cost=100000 from public.holdings);
  t:=public.create_purchase_order('BBCA',100000,gen_random_uuid()); perform public.execute_transaction(t.id);
  assert (select quantity=22.857142 and total_cost=200000 from public.holdings);
  assert (select average_purchase_price=round(total_cost/quantity,6) from public.holdings);
  t:=public.create_purchase_order('BBCA',100000,gen_random_uuid(),true); t:=public.execute_transaction(t.id);
  assert t.status='failed'; assert (select balance=299000 from public.wallets);
  assert (select count(*) from public.transactions)=5, 'All stored attempts in history';
  perform set_config('test.other_transaction',t.id::text,true);
end $$;
-- Inject a failure after wallet debit to prove all financial changes roll back.
reset role;
create function private.test_reject_ledger() returns trigger language plpgsql as $$ begin raise exception 'INJECTED_LEDGER_FAILURE'; end $$;
create trigger test_reject_ledger before insert on public.wallet_ledger for each row execute function private.test_reject_ledger();
set local role authenticated;
do $$ declare t public.transactions; begin
  t:=public.create_purchase_order('BBCA',100000,gen_random_uuid());
  begin perform public.execute_transaction(t.id); raise exception 'Expected injected failure'; exception when raise_exception then if sqlerrm<>'INJECTED_LEDGER_FAILURE' then raise; end if; end;
  assert (select balance=299000 from public.wallets), 'Debit rolled back';
  assert (select total_cost=200000 from public.holdings), 'Allocation rolled back';
  assert (select status='pending' from public.transactions where id=t.id), 'Status rolled back';
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',true);
do $$ begin
  assert (select count(*) from public.transactions)=0, 'Transaction isolation';
  assert (select count(*) from public.holdings)=0, 'Holdings isolation';
  assert (select count(*) from public.wallet_ledger)=0, 'Ledger isolation';
  begin perform public.execute_transaction(current_setting('test.other_transaction')::uuid); raise exception 'Other user execution accepted'; exception when raise_exception then if sqlerrm<>'TRANSACTION_UNAVAILABLE' then raise; end if; end;
end $$;
rollback;
