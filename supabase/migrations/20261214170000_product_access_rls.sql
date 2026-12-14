-- Enforce card-optional trial / paid access at the data layer (mirrors
-- @galaxia/core hasAccess). Shell gates (middleware, mobile layout, vela-chat)
-- are not enough: the anon/authenticated Supabase client could still read/write
-- owned rows after trial end. profiles stay owner-readable when expired so
-- /account and /subscribe can load billing state. support_requests insert stays
-- open. SECURITY DEFINER purge/export paths use service_role or bypass RLS.

create or replace function public.current_user_has_product_access()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (
      select
        p.comped is true
        or p.subscription_status in ('active', 'lifetime')
        or (
          coalesce(p.subscription_status, 'trialing') = 'trialing'
          and p.trial_ends_at is not null
          and p.trial_ends_at > now()
        )
      from public.profiles p
      where p.id = (select auth.uid())
    ),
    false
  );
$$;

comment on function public.current_user_has_product_access() is
  'RLS helper: true when auth.uid() may use product data (comped, paid, or live trial). Mirrors packages/core hasAccess.';

revoke all on function public.current_user_has_product_access() from public;
grant execute on function public.current_user_has_product_access() to authenticated, service_role;

-- Status hygiene: expired card-optional trials become canceled (access already
-- false via trial_ends_at; makes admin + crons honest).
update public.profiles
set subscription_status = 'canceled'
where comped is not true
  and subscription_status = 'trialing'
  and trial_ends_at is not null
  and trial_ends_at <= now();

-- people
drop policy if exists "people owner all" on public.people;
create policy "people owner all"
on public.people for all
using (
  owner_id = (select auth.uid())
  and (select public.current_user_has_product_access())
)
with check (
  owner_id = (select auth.uid())
  and (select public.current_user_has_product_access())
);

-- notes
drop policy if exists "notes owner all" on public.notes;
create policy "notes owner all"
on public.notes for all
using (
  owner_id = (select auth.uid())
  and (select public.current_user_has_product_access())
)
with check (
  owner_id = (select auth.uid())
  and (select public.current_user_has_product_access())
);

-- threads
drop policy if exists "threads owner all" on public.threads;
create policy "threads owner all"
on public.threads for all
using (
  owner_id = (select auth.uid())
  and (select public.current_user_has_product_access())
)
with check (
  owner_id = (select auth.uid())
  and (select public.current_user_has_product_access())
);

-- groups
drop policy if exists "groups owner all" on public.groups;
create policy "groups owner all"
on public.groups for all
using (
  owner_id = (select auth.uid())
  and (select public.current_user_has_product_access())
)
with check (
  owner_id = (select auth.uid())
  and (select public.current_user_has_product_access())
);

-- relationships
drop policy if exists "relationships owner all" on public.relationships;
create policy "relationships owner all"
on public.relationships for all
using (
  owner_id = (select auth.uid())
  and (select public.current_user_has_product_access())
)
with check (
  owner_id = (select auth.uid())
  and (select public.current_user_has_product_access())
  and exists (
    select 1 from people
    where people.id = relationships.person_a
      and people.owner_id = (select auth.uid())
  )
  and exists (
    select 1 from people
    where people.id = relationships.person_b
      and people.owner_id = (select auth.uid())
  )
);

-- synastry
drop policy if exists "synastry owner all" on public.synastry;
create policy "synastry owner all"
on public.synastry for all
using (
  owner_id = (select auth.uid())
  and (select public.current_user_has_product_access())
)
with check (
  owner_id = (select auth.uid())
  and (select public.current_user_has_product_access())
  and exists (
    select 1 from people
    where people.id = synastry.person_low
      and people.owner_id = (select auth.uid())
  )
  and exists (
    select 1 from people
    where people.id = synastry.person_high
      and people.owner_id = (select auth.uid())
  )
);

-- person_daily_nudges
drop policy if exists "person_daily_nudges owner all" on public.person_daily_nudges;
create policy "person_daily_nudges owner all"
on public.person_daily_nudges for all
using (
  owner_id = (select auth.uid())
  and (select public.current_user_has_product_access())
  and exists (
    select 1 from people p
    where p.id = person_daily_nudges.person_id
      and p.owner_id = (select auth.uid())
  )
)
with check (
  owner_id = (select auth.uid())
  and (select public.current_user_has_product_access())
  and exists (
    select 1 from people p
    where p.id = person_daily_nudges.person_id
      and p.owner_id = (select auth.uid())
  )
);

-- memorial_milestones
drop policy if exists "memorial_milestones owner all" on public.memorial_milestones;
create policy "memorial_milestones owner all"
on public.memorial_milestones for all
using (
  user_id = (select auth.uid())
  and (select public.current_user_has_product_access())
  and exists (
    select 1 from people p
    where p.id = memorial_milestones.profile_id
      and p.owner_id = (select auth.uid())
  )
)
with check (
  user_id = (select auth.uid())
  and (select public.current_user_has_product_access())
  and exists (
    select 1 from people p
    where p.id = memorial_milestones.profile_id
      and p.owner_id = (select auth.uid())
  )
);

-- relational_transits
drop policy if exists "relational_transits owner all" on public.relational_transits;
create policy "relational_transits owner all"
on public.relational_transits for all
using (
  owner_id = (select auth.uid())
  and (select public.current_user_has_product_access())
)
with check (
  owner_id = (select auth.uid())
  and (select public.current_user_has_product_access())
);

-- push_tokens
drop policy if exists "push_tokens owner all" on public.push_tokens;
create policy "push_tokens owner all"
on public.push_tokens for all
using (
  owner_id = (select auth.uid())
  and (select public.current_user_has_product_access())
)
with check (
  owner_id = (select auth.uid())
  and (select public.current_user_has_product_access())
);

-- comparison_history
drop policy if exists "comparison_history owner all" on public.comparison_history;
create policy "comparison_history owner all"
on public.comparison_history for all
using (
  owner_id = (select auth.uid())
  and (select public.current_user_has_product_access())
)
with check (
  owner_id = (select auth.uid())
  and (select public.current_user_has_product_access())
);

-- invites
drop policy if exists "invites owner manage" on public.invites;
create policy "invites owner manage"
on public.invites for all to authenticated
using (
  from_user = (select auth.uid())
  and (select public.current_user_has_product_access())
)
with check (
  from_user = (select auth.uid())
  and (select public.current_user_has_product_access())
  and (
    person_id is null
    or exists (
      select 1 from people
      where people.id = invites.person_id
        and people.owner_id = (select auth.uid())
    )
  )
);

-- charts
drop policy if exists "charts via owned person read" on public.charts;
create policy "charts via owned person read"
on public.charts for select
using (
  (select public.current_user_has_product_access())
  and exists (
    select 1 from people
    where people.id = charts.person_id
      and people.owner_id = (select auth.uid())
  )
);

drop policy if exists "charts via owned person update" on public.charts;
create policy "charts via owned person update"
on public.charts for update
using (
  (select public.current_user_has_product_access())
  and exists (
    select 1 from people
    where people.id = charts.person_id
      and people.owner_id = (select auth.uid())
  )
)
with check (
  (select public.current_user_has_product_access())
  and exists (
    select 1 from people
    where people.id = charts.person_id
      and people.owner_id = (select auth.uid())
  )
);

drop policy if exists "charts via owned person write" on public.charts;
create policy "charts via owned person write"
on public.charts for insert
with check (
  (select public.current_user_has_product_access())
  and exists (
    select 1 from people
    where people.id = charts.person_id
      and people.owner_id = (select auth.uid())
  )
);

-- group_members
drop policy if exists "group members via owner group delete" on public.group_members;
create policy "group members via owner group delete"
on public.group_members for delete
using (
  (select public.current_user_has_product_access())
  and exists (
    select 1 from groups
    where groups.id = group_members.group_id
      and groups.owner_id = (select auth.uid())
  )
);

drop policy if exists "group members via owner group read" on public.group_members;
create policy "group members via owner group read"
on public.group_members for select
using (
  (select public.current_user_has_product_access())
  and exists (
    select 1 from groups
    where groups.id = group_members.group_id
      and groups.owner_id = (select auth.uid())
  )
);

drop policy if exists "group members via owner group write" on public.group_members;
create policy "group members via owner group write"
on public.group_members for insert
with check (
  (select public.current_user_has_product_access())
  and exists (
    select 1 from groups
    where groups.id = group_members.group_id
      and groups.owner_id = (select auth.uid())
  )
  and exists (
    select 1 from people
    where people.id = group_members.person_id
      and people.owner_id = (select auth.uid())
  )
);

-- messages
drop policy if exists "messages via participant read" on public.messages;
create policy "messages via participant read"
on public.messages for select
using (
  (select public.current_user_has_product_access())
  and (
    exists (
      select 1 from thread_participants
      where thread_participants.thread_id = messages.thread_id
        and thread_participants.user_id = (select auth.uid())
        and thread_participants.consented_at is not null
        and thread_participants.left_at is null
    )
    or exists (
      select 1 from threads
      where threads.id = messages.thread_id
        and threads.owner_id = (select auth.uid())
    )
  )
);

drop policy if exists "messages via participant write" on public.messages;
create policy "messages via participant write"
on public.messages for insert
with check (
  (select public.current_user_has_product_access())
  and (
    exists (
      select 1 from thread_participants
      where thread_participants.thread_id = messages.thread_id
        and thread_participants.user_id = (select auth.uid())
        and thread_participants.consented_at is not null
        and thread_participants.left_at is null
    )
    or exists (
      select 1 from threads
      where threads.id = messages.thread_id
        and threads.owner_id = (select auth.uid())
    )
  )
);

-- thread_participants
drop policy if exists "thread participants own or owner delete" on public.thread_participants;
create policy "thread participants own or owner delete"
on public.thread_participants for delete
using (
  (select public.current_user_has_product_access())
  and (
    user_id = (select auth.uid())
    or exists (
      select 1 from threads
      where threads.id = thread_participants.thread_id
        and threads.owner_id = (select auth.uid())
    )
  )
);

drop policy if exists "thread participants own row read" on public.thread_participants;
create policy "thread participants own row read"
on public.thread_participants for select
using (
  (select public.current_user_has_product_access())
  and (
    user_id = (select auth.uid())
    or exists (
      select 1 from threads
      where threads.id = thread_participants.thread_id
        and threads.owner_id = (select auth.uid())
    )
  )
);

drop policy if exists "thread participants own row update" on public.thread_participants;
create policy "thread participants own row update"
on public.thread_participants for update
using (
  (select public.current_user_has_product_access())
  and (
    user_id = (select auth.uid())
    or exists (
      select 1 from threads
      where threads.id = thread_participants.thread_id
        and threads.owner_id = (select auth.uid())
    )
  )
)
with check (
  (select public.current_user_has_product_access())
  and (
    user_id = (select auth.uid())
    or exists (
      select 1 from threads
      where threads.id = thread_participants.thread_id
        and threads.owner_id = (select auth.uid())
    )
  )
);

drop policy if exists "thread participants owner insert" on public.thread_participants;
create policy "thread participants owner insert"
on public.thread_participants for insert
with check (
  (select public.current_user_has_product_access())
  and exists (
    select 1 from threads
    where threads.id = thread_participants.thread_id
      and threads.owner_id = (select auth.uid())
  )
);

-- transits
drop policy if exists "transits via owned person read" on public.transits;
create policy "transits via owned person read"
on public.transits for select
using (
  (select public.current_user_has_product_access())
  and exists (
    select 1 from people
    where people.id = transits.person_id
      and people.owner_id = (select auth.uid())
  )
);

drop policy if exists "transits via owned person update" on public.transits;
create policy "transits via owned person update"
on public.transits for update
using (
  (select public.current_user_has_product_access())
  and exists (
    select 1 from people
    where people.id = transits.person_id
      and people.owner_id = (select auth.uid())
  )
)
with check (
  (select public.current_user_has_product_access())
  and exists (
    select 1 from people
    where people.id = transits.person_id
      and people.owner_id = (select auth.uid())
  )
);

drop policy if exists "transits via owned person write" on public.transits;
create policy "transits via owned person write"
on public.transits for insert
with check (
  (select public.current_user_has_product_access())
  and exists (
    select 1 from people
    where people.id = transits.person_id
      and people.owner_id = (select auth.uid())
  )
);