-- How long people stay on each page, for Stork's stats. One row per page view,
-- updated as the view goes on. No name, address or cookie: `sitting_id` is a
-- random id that lasts as long as the browser tab, only so that the pages of one
-- visit can be added together. No policies, so only the service role reads or
-- writes it; the functions are for that role alone too.
create table if not exists public.page_visits (
  id uuid primary key,
  sitting_id uuid not null,
  path text not null,
  seconds integer not null check (seconds between 0 and 3600),
  created_at timestamptz not null default now()
);

alter table public.page_visits enable row level security;

create or replace function public.page_time_stats()
returns table (path text, visits bigint, average_seconds numeric)
language sql stable as $$
  select path, count(*), avg(seconds)
  from public.page_visits
  group by path
  order by count(*) desc
  limit 20
$$;

create or replace function public.sitting_stats()
returns table (sittings bigint, average_seconds numeric)
language sql stable as $$
  select count(*), coalesce(avg(total), 0)
  from (
    select sum(seconds) as total
    from public.page_visits
    group by sitting_id
  ) as per_sitting
$$;

revoke execute on function public.page_time_stats() from public, anon, authenticated;
revoke execute on function public.sitting_stats() from public, anon, authenticated;
grant execute on function public.page_time_stats() to service_role;
grant execute on function public.sitting_stats() to service_role;
