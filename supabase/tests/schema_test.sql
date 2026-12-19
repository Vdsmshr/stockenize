begin;
do $$ begin
  assert not exists(select 1 from pg_tables where schemaname='public' and not rowsecurity), 'Every app table must enable RLS';
  assert (select count(*) from public.equities)=4, 'Four seeded equities';
  assert not exists(select 1 from public.wallets), 'Seed must never create funded users';
  assert (select bool_and('security_invoker=true'=any(reloptions)) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and relkind='v'), 'Views must honor invoker RLS';
  begin update public.equities set previous_close='NaN'::numeric; raise exception 'NaN price accepted'; exception when check_violation then null; end;
end $$;
insert into auth.users(id,raw_user_meta_data) values('00000000-0000-4000-8000-000000000001','{"role":"admin","balance":100000000}');
do $$ begin
  assert (select role='investor' from public.user_roles where user_id='00000000-0000-4000-8000-000000000001'), 'Metadata cannot grant admin';
  assert (select balance=0 from public.wallets where user_id='00000000-0000-4000-8000-000000000001'), 'Wallet starts at zero';
  assert (select count(*) from public.portfolios)=1;
  assert (select count(*) from public.investor_profiles)=1;
end $$;
rollback;
