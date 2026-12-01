begin;
insert into auth.users(id) values('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',true);
do $$ begin
  assert (select count(*) from public.profiles)=1, 'Only own profile';
  assert (select count(*) from public.wallets)=1, 'Only own wallet';
  assert not public.is_admin(), 'Investor cannot admin';
  begin update public.wallets set balance=100000; raise exception 'Wallet update unexpectedly allowed'; exception when insufficient_privilege then null; end;
  begin update public.user_roles set role='admin'; raise exception 'Role update unexpectedly allowed'; exception when insufficient_privilege then null; end;
  begin insert into public.holdings(portfolio_id,equity_id,quantity,total_cost) select p.id,e.id,1,10000 from public.portfolios p cross join public.equities e limit 1; raise exception 'Holding write allowed'; exception when insufficient_privilege then null; end;
  update public.equities set current_price=1;
  assert not exists(select 1 from public.equities where current_price=1), 'RLS must filter investor market updates';
  update public.profiles set full_name='Allowed' where id=auth.uid();
  update public.profiles set full_name='Forbidden' where id='00000000-0000-4000-8000-000000000002';
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',true);
do $$ begin
  assert (select count(*) from public.profiles)=1;
  assert (select full_name='Investor' from public.profiles), 'Other identity not changed';
end $$;
reset role;
update public.user_roles set role='admin' where user_id='00000000-0000-4000-8000-000000000002';
set local role authenticated;
do $$ begin
  assert public.is_admin(), 'Only DB-assigned role enables administration';
  assert (select count(*) from public.profiles)=2;
  update public.equities set current_price=current_price where symbol='BBCA';
  begin update public.wallets set balance=1; raise exception 'Admin browser bypassed financial RPC'; exception when insufficient_privilege then null; end;
end $$;
set local role anon;
do $$ begin
  begin perform * from public.wallets; raise exception 'Anonymous wallet read allowed'; exception when insufficient_privilege then null; end;
  begin perform public.create_demo_top_up(10000,'bca-va',gen_random_uuid()); raise exception 'Anonymous RPC allowed'; exception when insufficient_privilege then null; end;
end $$;
rollback;
