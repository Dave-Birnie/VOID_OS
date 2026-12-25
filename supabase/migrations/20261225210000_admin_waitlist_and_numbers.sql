-- For the admin area: who joined the Kickstarter waitlist, and the numbers behind Analytics.
-- It only adds. What is in the database stays as it is, and running it again does no harm.
-- If something is missing in the database, it stops and changes nothing. tests/admin-numbers-db.test.cjs tries all of it.
begin;

do $$
declare missing text;
begin
  select string_agg(need, ', ') into missing
  from unnest(array['void_waitlist.email', 'void_waitlist.name', 'void_page_views.path', 'void_page_views.referrer', 'void_page_views.visitor_hash',
    'void_page_views.user_id', 'void_page_views.device', 'void_page_views.country', 'void_page_views.created_at', 'profiles.role', 'profiles.last_active',
    'profiles.referred_by', 'profiles.created_at', 'user_apps.app_id', 'user_apps.active', 'community_messages.created_at']) as need
  where not exists (select 1 from information_schema.columns c where c.table_schema = 'public' and c.table_name || '.' || c.column_name = need);
  if to_regprocedure('public.is_admin()') is null then missing := concat_ws(', ', missing, 'is_admin()'); end if;
  if exists (select 1 from pg_class c where c.oid = to_regclass('public.void_waitlist') and not c.relrowsecurity) then missing := concat_ws(', ', missing, 'row level security on void_waitlist'); end if;
  if missing is not null then raise exception 'Nothing was changed. Missing here: %.', missing; end if;
end $$;

-- 1. The waitlist: where somebody came from (a website, or the word in the link they used), and when they joined.
alter table public.void_waitlist add column if not exists source text;
alter table public.void_waitlist drop constraint if exists void_waitlist_source_length;
alter table public.void_waitlist add constraint void_waitlist_source_length check (char_length(source) <= 120);
grant insert (source) on public.void_waitlist to anon, authenticated;
do $$
declare known text;
begin
  if not exists (select 1 from information_schema.columns c where c.table_schema = 'public' and c.table_name = 'void_waitlist' and c.column_name = 'created_at') then
    alter table public.void_waitlist add column created_at timestamptz;
    -- For the people who are on the list already: the time from another column, if there is one. Otherwise it stays empty.
    select c.column_name into known from information_schema.columns c
      where c.table_schema = 'public' and c.table_name = 'void_waitlist' and c.data_type like 'timestamp%' and c.column_name <> 'created_at' order by c.ordinal_position limit 1;
    if known is not null then execute format('update public.void_waitlist set created_at = %I', known); end if;
    alter table public.void_waitlist alter column created_at set default now();
  end if;
end $$;

-- Only an admin reads the list, or takes somebody off it who asked for that.
drop policy if exists "waitlist: admin reads" on public.void_waitlist;
create policy "waitlist: admin reads" on public.void_waitlist for select to authenticated using ((select public.is_admin()));
drop policy if exists "waitlist: admin removes" on public.void_waitlist;
create policy "waitlist: admin removes" on public.void_waitlist for delete to authenticated using ((select public.is_admin()));
grant select, delete on public.void_waitlist to authenticated;

-- 2. All the numbers for one period, in one answer. Days begin at midnight in p_tz.
--    p_from: the first day; empty for everything there is. p_to: the last day. p_step: hour, day, week or month.
--    p_before: the first day of the period to compare with. It is cut off as far in as this one is now.
--    p_source: a pattern for where people came from; '' for not known. p_country, p_device, p_page: only those visitors.
--    p_mine: also count the visits of admins.
--    A visitor is one person on one day: the code that stands for them changes every day.
create or replace function public.analytics_report(p_from date, p_to date, p_step text default 'day', p_before date default null, p_tz text default 'America/Toronto',
  p_source text default null, p_country text default null, p_device text default null, p_page text default null, p_mine boolean default false)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  first_day timestamp; last_end timestamp := p_to + 1; before_day timestamp := p_before; -- On the clock in p_tz.
  a timestamptz; z timestamptz; b timestamptz; y timestamptz; -- This period is a to z, the one before is b to y.
  one interval; result jsonb;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  if p_step not in ('hour', 'day', 'week', 'month') then raise exception 'unknown step'; end if;
  one := ('1 ' || p_step)::interval;
  first_day := coalesce(p_from::timestamp, date_trunc('month', least((select min(created_at) from void_page_views), (select min(created_at) from void_waitlist), (select min(created_at) from profiles)) at time zone p_tz), p_to::timestamp);
  if last_end <= first_day or last_end - first_day > interval '20 years' then raise exception 'unknown period'; end if;
  a := first_day at time zone p_tz;
  z := greatest(a, least(last_end at time zone p_tz, now()));
  b := before_day at time zone p_tz;
  y := least(a, (before_day + ((z at time zone p_tz) - first_day)) at time zone p_tz);

  with seen as materialized (
    select v.visitor_hash as who, v.created_at >= a as cur, v.created_at as at, v.path, nullif(v.referrer, '') as source, v.device, v.country, v.user_id
    from void_page_views v where (v.created_at >= a and v.created_at < z) or (v.created_at >= b and v.created_at < y)
  ), own as materialized (
    select distinct s.who from seen s join profiles p on p.id = s.user_id where p.role = 'admin' and not p_mine
  ), people as (
    select s.who, s.cur, min(s.at) as came, count(*) as opened, (array_agg(s.path order by s.at))[1] as arrived, bool_or(s.path = p_page) as on_page,
      (array_agg(s.source order by s.at) filter (where s.source is not null))[1] as source,
      (array_agg(s.country order by s.at) filter (where s.country is not null))[1] as country, (array_agg(s.device order by s.at) filter (where s.device is not null))[1] as device
    from seen s where s.who not in (select o.who from own o) group by s.who, s.cur
  ), kept as materialized (
    select * from people p
    where (p_source is null or (p_source = '' and p.source is null) or (p_source <> '' and p.source ~* p_source))
      and (p_country is null or coalesce(p.country, '') = p_country) and (p_device is null or coalesce(p.device, '') = p_device) and (p_page is null or p.on_page)
  ), opened as materialized (
    select s.who, s.cur, s.at, s.path, p_page is null or s.path = p_page as counts from seen s join kept k on k.who = s.who and k.cur = s.cur
  ), joined as materialized (
    select w.created_at >= a as cur, w.created_at as at, nullif(w.source, '') as source
    from void_waitlist w where ((w.created_at >= a and w.created_at < z) or (w.created_at >= b and w.created_at < y))
      and (p_source is null or (p_source = '' and nullif(w.source, '') is null) or (p_source <> '' and w.source ~* p_source))
  ), accounts as materialized (
    select p.created_at >= a as cur, p.created_at as at, p.referred_by from profiles p where (p.created_at >= a and p.created_at < z) or (p.created_at >= b and p.created_at < y)
  ), slots as (
    select row_number() over (order by g) as n, true as cur, g as slot from generate_series(date_trunc(p_step, first_day), last_end - interval '1 second', one) g
    union all
    select row_number() over (order by g), false, g from generate_series(date_trunc(p_step, before_day), before_day + (last_end - first_day) - interval '1 second', one) g
  ), counted as (
    select s.n, s.cur, s.slot, v.visitors, v.views, j.joined, c.accounts
    from slots s
    left join (select o.cur, date_trunc(p_step, o.at at time zone p_tz) as slot, count(distinct o.who) as visitors, count(*) as views from opened o where o.counts group by 1, 2) v on v.cur = s.cur and v.slot = s.slot
    left join (select o.cur, date_trunc(p_step, o.at at time zone p_tz) as slot, count(*) as joined from joined o group by 1, 2) j on j.cur = s.cur and j.slot = s.slot
    left join (select o.cur, date_trunc(p_step, o.at at time zone p_tz) as slot, count(*) as accounts from accounts o group by 1, 2) c on c.cur = s.cur and c.slot = s.slot
  ), totals as (
    select t.cur, jsonb_build_object('visitors', (select count(*) from kept k where k.cur = t.cur), 'views', (select count(*) from opened o where o.cur = t.cur and o.counts),
      'joined', (select count(*) from joined j where j.cur = t.cur), 'accounts', (select count(*) from accounts c where c.cur = t.cur)) as numbers
    from (values (true), (false)) t(cur)
  )
  select jsonb_build_object(
    'from', first_day::date, 'to', p_to, 'until', z, 'before_from', p_before, 'before_until', case when b is null then null else y end,
    'totals', (select numbers from totals where cur), 'before', case when b is null then null else (select numbers from totals where not cur) end,
    'one_page', (select count(*) from kept k where k.cur and k.opened = 1),
    'series', (select coalesce(jsonb_agg(jsonb_build_object('at', to_char(c.slot, 'YYYY-MM-DD"T"HH24:MI'), 'visitors', coalesce(c.visitors, 0), 'views', coalesce(c.views, 0), 'joined', coalesce(c.joined, 0), 'accounts', coalesce(c.accounts, 0),
        'before', case when d.n is null then null else jsonb_build_object('at', to_char(d.slot, 'YYYY-MM-DD"T"HH24:MI'), 'visitors', coalesce(d.visitors, 0), 'views', coalesce(d.views, 0), 'joined', coalesce(d.joined, 0), 'accounts', coalesce(d.accounts, 0)) end) order by c.n), '[]')
      from counted c left join counted d on d.n = c.n and not d.cur where c.cur),
    'pages', (select coalesce(jsonb_agg(r), '[]') from (select o.path as name, count(distinct o.who) as visitors, count(*) as views from opened o where o.cur group by 1 order by 2 desc, 3 desc, 1 limit 200) r),
    'arrived', (select coalesce(jsonb_agg(r), '[]') from (select k.arrived as name, count(*) as visitors from kept k where k.cur group by 1 order by 2 desc, 1 limit 100) r),
    'sources', (select coalesce(jsonb_agg(r), '[]') from (select coalesce(k.source, '') as name, count(*) as visitors from kept k where k.cur group by 1 order by 2 desc, 1 limit 500) r),
    'joined_from', (select coalesce(jsonb_agg(r), '[]') from (select coalesce(j.source, '') as name, count(*) as joined from joined j where j.cur group by 1 order by 2 desc, 1 limit 500) r),
    'countries', (select coalesce(jsonb_agg(r), '[]') from (select coalesce(k.country, '') as name, count(*) as visitors from kept k where k.cur group by 1 order by 2 desc, 1 limit 250) r),
    'devices', (select coalesce(jsonb_agg(r), '[]') from (select coalesce(k.device, '') as name, count(*) as visitors from kept k where k.cur group by 1 order by 2 desc, 1 limit 10) r),
    'hours', (select coalesce(jsonb_agg(r), '[]') from (select extract(isodow from k.came at time zone p_tz)::int as day, extract(hour from k.came at time zone p_tz)::int / 3 as part, count(*) as visitors from kept k where k.cur group by 1, 2 order by 1, 2) r),
    'here_now', (select count(distinct v.visitor_hash) from void_page_views v where v.created_at > now() - interval '30 minutes'
      and (p_mine or v.visitor_hash not in (select o.visitor_hash from void_page_views o join profiles p on p.id = o.user_id where p.role = 'admin' and o.created_at > now() - interval '1 day'))),
    'members', jsonb_build_object('all', (select count(*) from profiles), 'day', (select count(*) from profiles where last_active > now() - interval '1 day'), 'week', (select count(*) from profiles where last_active > now() - interval '7 days'),
      'month', (select count(*) from profiles where last_active > now() - interval '30 days'), 'invited', (select count(*) from accounts c where c.cur and c.referred_by is not null),
      'messages', (select count(*) from community_messages m where m.created_at >= a and m.created_at < z),
      'apps', (select coalesce(jsonb_agg(r), '[]') from (select u.app_id as name, count(*) as members from user_apps u where u.active group by 1 order by 2 desc, 1 limit 60) r))
  ) into result;
  return result;
end; $$;

revoke all on function public.analytics_report(date, date, text, date, text, text, text, text, text, boolean) from public, anon;
grant execute on function public.analytics_report(date, date, text, date, text, text, text, text, text, boolean) to authenticated;

notify pgrst, 'reload schema';
commit;
