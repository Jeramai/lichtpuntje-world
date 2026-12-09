-- public reading

-- An unlisted article leaves the library, the reuse pool and the public pages; its readers keep it in their history.
alter table public.articles add column listed boolean not null default true;

drop index public.articles_shelf;
create index articles_shelf on public.articles (target, level, topic, created_at desc) where listed;

create policy "articles_select_listed" on public.articles for select
  to anon using (listed);
grant select on public.articles to anon;

create policy "article_glosses_select_listed" on public.article_glosses for select
  to anon using (exists (select 1 from public.articles a where a.id = article_id and a.listed));
grant select on public.article_glosses to anon;

create or replace function public.next_shared_article(p_target text, p_level text, p_length text, p_topic text, p_skip_urls text[])
returns setof public.articles
language sql stable set search_path = '' as $$
  select a.* from public.articles a
  where a.listed and a.target = p_target and a.level = p_level and a.length = p_length and a.topic = p_topic
    and not (a.source->>'url' = any (p_skip_urls))
    and not exists (select 1 from public.reads r where r.article_id = a.id and r.owner_id = (select auth.uid()))
  order by a.created_at desc
  limit 1;
$$;
