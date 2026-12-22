-- Paid-first signup (VPO-5): external accounts no longer receive an automatic
-- 14-day trial. Existing trialing/active/comped/lifetime rows are untouched.
-- Access for new users flows through RevenueCat (active) or admin comp only.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, subscription_status, trial_ends_at)
  values (new.id, 'canceled', null)
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Rows inserted without an explicit status should not default to trialing.
alter table public.profiles
  alter column subscription_status set default 'canceled';

comment on function public.handle_new_user() is
  'Creates profiles.id on auth.users insert. Paid-first: subscription_status=canceled, trial_ends_at=null until RevenueCat or admin comp grants access. SECURITY DEFINER; ON CONFLICT DO NOTHING.';