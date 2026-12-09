-- reminder sends

-- Only the server reads and writes it: no grant to anon or authenticated, so no policy is needed.
create table public.reminder_sends (
  owner_id text not null references auth."user"(id) on delete cascade,
  kind     text not null check (kind in ('morning', 'evening')),
  day      date not null,
  sent_at  timestamptz not null default now(),
  primary key (owner_id, kind, day)
);

alter table public.reminder_sends enable row level security;
grant select, insert, delete on public.reminder_sends to service_role;
