-- OPTIONAL, MANUAL ONLY. Replace this placeholder with ONE reviewed auth.users
-- UUID. Do not run against unknown users; never import former browser balances.
-- Not included in migrations/setup/seeds. Run as a trusted SQL administrator.
begin;
do $$
declare target_user uuid := '<REVIEWED_AUTH_USER_UUID>';
begin
  if not exists(select 1 from auth.users where id=target_user) then raise exception 'Reviewed Auth user does not exist'; end if;
  insert into public.profiles(id) values(target_user) on conflict(id) do nothing;
  insert into public.user_roles(user_id,role) values(target_user,'investor') on conflict(user_id) do nothing;
  insert into public.investor_profiles(user_id) values(target_user) on conflict(user_id) do nothing;
  insert into public.wallets(user_id,currency,balance) values(target_user,'IDR',0) on conflict(user_id,currency) do nothing;
  insert into public.portfolios(user_id) values(target_user) on conflict(user_id) do nothing;
end $$;
commit;
