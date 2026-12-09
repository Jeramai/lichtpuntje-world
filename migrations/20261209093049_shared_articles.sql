-- shared articles, reads and learned days

-- Every reader sees every article; only the server writes them.
create table public.articles (
  id         uuid primary key,
  author_id  text references auth."user"(id) on delete set null,
  target     text not null,
  level      text not null,
  style      text not null,
  length     text not null,
  topic      text not null,
  title      text not null,
  paragraphs jsonb not null,
  source     jsonb not null,
  image      jsonb,
  follow_up  jsonb,
  model      text not null,
  created_at timestamptz not null default now()
);
create index articles_shelf on public.articles (target, level, topic, created_at desc);
create index articles_author on public.articles (author_id);

alter table public.articles enable row level security;
create policy "articles_select_all" on public.articles for select
  to authenticated using (true);
grant select on public.articles to authenticated;
grant select, insert, update on public.articles to service_role;

create table public.article_glosses (
  article_id uuid not null references public.articles(id) on delete cascade,
  native     text not null,
  gloss      jsonb not null,
  primary key (article_id, native)
);

alter table public.article_glosses enable row level security;
create policy "article_glosses_select_visible" on public.article_glosses for select
  to authenticated using (exists (select 1 from public.articles a where a.id = article_id));
grant select on public.article_glosses to authenticated;
grant select, insert on public.article_glosses to service_role;

-- follow_up_of has no foreign key: articles read before the move live only on the device.
create table public.reads (
  owner_id     text not null default auth.uid() references auth."user"(id) on delete cascade,
  article_id   uuid not null references public.articles(id) on delete cascade,
  day          date not null,
  read_at      timestamptz not null default now(),
  liked        boolean not null default false,
  feel         text check (feel in ('easy', 'hard')),
  follow_up_of uuid,
  primary key (owner_id, article_id)
);
create index reads_article on public.reads (article_id);

alter table public.reads enable row level security;
create policy "reads_select_own" on public.reads for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "reads_insert_own" on public.reads for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "reads_update_own" on public.reads for update
  to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
grant select on public.reads to authenticated;
grant insert (article_id, day, follow_up_of), update (liked, feel) on public.reads to authenticated;

create table public.learned_days (
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  day      date not null,
  primary key (owner_id, day)
);

alter table public.learned_days enable row level security;
create policy "learned_days_select_own" on public.learned_days for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "learned_days_insert_own" on public.learned_days for insert
  to authenticated with check ((select auth.uid()) = owner_id);
grant select, insert (day) on public.learned_days to authenticated;
grant select on public.learned_days to service_role;

-- Runs as the caller, so row level security limits the reads it checks to the caller's own.
create function public.next_shared_article(p_target text, p_level text, p_length text, p_topic text, p_skip_urls text[])
returns setof public.articles
language sql stable set search_path = '' as $$
  select a.* from public.articles a
  where a.target = p_target and a.level = p_level and a.length = p_length and a.topic = p_topic
    and not (a.source->>'url' = any (p_skip_urls))
    and not exists (select 1 from public.reads r where r.article_id = a.id and r.owner_id = (select auth.uid()))
  order by a.created_at desc
  limit 1;
$$;
revoke execute on function public.next_shared_article(text, text, text, text, text[]) from public, anon;
grant execute on function public.next_shared_article(text, text, text, text, text[]) to authenticated;
