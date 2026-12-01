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
