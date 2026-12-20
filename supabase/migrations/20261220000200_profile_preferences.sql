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
