-- usage and reminders

create view public.me with (security_invoker = true) as select auth.uid() as id;
grant select on public.me to authenticated;

create table public.usage (
  owner_id text not null references auth."user"(id) on delete cascade,
  kind     text not null check (kind in ('articles', 'glosses')),
  day      date not null,
  count    integer not null default 0,
  primary key (owner_id, kind, day)
);

alter table public.usage enable row level security;
create policy "usage_select_own" on public.usage for select
  to authenticated using ((select auth.uid()) = owner_id);
grant select on public.usage to authenticated;
grant select, insert, update on public.usage to service_role;

-- Only the server counts, so a user cannot reset their own daily limit.
create function public.count_use(p_owner text, p_kind text, p_day date) returns integer
language sql set search_path = '' as $$
  insert into public.usage (owner_id, kind, day, count) values (p_owner, p_kind, p_day, 1)
  on conflict (owner_id, kind, day) do update set count = public.usage.count + 1
  returning count;
$$;
revoke execute on function public.count_use(text, text, date) from public, anon, authenticated;
grant execute on function public.count_use(text, text, date) to service_role;

create table public.reminders (
  owner_id     text primary key default auth.uid() references auth."user"(id) on delete cascade,
  subscription jsonb not null,
  times        jsonb not null,
  time_zone    text not null,
  updated_at   timestamptz not null default now()
);

alter table public.reminders enable row level security;
create policy "reminders_select_own" on public.reminders for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "reminders_insert_own" on public.reminders for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "reminders_update_own" on public.reminders for update
  to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "reminders_delete_own" on public.reminders for delete
  to authenticated using ((select auth.uid()) = owner_id);
grant select, delete on public.reminders to authenticated;
grant insert (subscription, times, time_zone, updated_at), update (subscription, times, time_zone, updated_at)
  on public.reminders to authenticated;
grant select, delete on public.reminders to service_role;
