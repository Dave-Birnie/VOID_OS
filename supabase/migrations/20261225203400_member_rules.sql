-- What members may change in their profile, who can read a locked dev log, and how big a page visit may be.
-- Run in the live database on December 25, 2026. Running it again does no harm.
-- If something is missing in the database, it stops and changes nothing. tests/member-rules-db.test.cjs tries every rule.
begin;

do $$
declare missing text;
begin
  select string_agg(need, ', ') into missing
  from unnest(array['profiles.email', 'profiles.role', 'profiles.has_dev_pass', 'profiles.is_founding_backer', 'profiles.early_access',
    'profiles.ai_subscription_active', 'profiles.monthly_token_limit', 'profiles.monthly_tokens_used', 'profiles.extra_token_credits',
    'profiles.referral_code', 'profiles.referred_by', 'profiles.created_at', 'profiles.website_url', 'profiles.x_url', 'profiles.github_url',
    'profiles.youtube_url', 'profiles.avatar_url', 'profiles.app_settings', 'devlogs.is_locked', 'void_page_views.path', 'void_page_views.referrer',
    'void_page_views.visitor_hash', 'void_page_views.device', 'void_page_views.country', 'void_page_views.user_id']) as need
  where not exists (select 1 from information_schema.columns c where c.table_schema = 'public' and c.table_name || '.' || c.column_name = need);
  if to_regprocedure('public.is_admin()') is null then missing := concat_ws(', ', missing, 'is_admin()'); end if;
  if missing is not null then raise exception 'Nothing was changed. Missing here: %.', missing; end if;
end $$;

-- 1. Members change their own profile, but not what has to be earned, paid for or set by an admin.
--    Badge checks and invites run as the database owner, so they keep working.
create or replace function public.guard_profile_perks()
returns trigger language plpgsql set search_path = public as $$
begin
  if current_user in ('anon', 'authenticated') and not public.is_admin()
     and (new.email, new.role, new.has_dev_pass, new.is_founding_backer, new.early_access, new.ai_subscription_active, new.monthly_token_limit,
          new.monthly_tokens_used, new.extra_token_credits, new.referral_code, new.referred_by, new.created_at)
         is distinct from
         (old.email, old.role, old.has_dev_pass, old.is_founding_backer, old.early_access, old.ai_subscription_active, old.monthly_token_limit,
          old.monthly_tokens_used, old.extra_token_credits, old.referral_code, old.referred_by, old.created_at)
  then raise exception 'That part of a profile cannot be changed here.' using errcode = '42501';
  end if;
  -- A new link has to be a web address. Old ones are left alone.
  if exists (select 1 from unnest(array[new.website_url, new.x_url, new.github_url, new.youtube_url, new.avatar_url],
                                  array[old.website_url, old.x_url, old.github_url, old.youtube_url, old.avatar_url]) as link(now_is, was)
             where now_is is distinct from was and now_is <> '' and now_is !~* '^https?://')
  then raise exception 'A link has to start with https://' using errcode = '22023';
  end if;
  return new;
end; $$;
create or replace trigger profiles_guard_perks before update on public.profiles for each row execute function public.guard_profile_perks();

-- 2. A locked dev log opens for the admin and for members with a Dev Pass.
alter policy "devlogs: public read" on public.devlogs
  using (is_locked = false or public.is_admin() or exists (select 1 from public.profiles p where p.id = auth.uid() and p.has_dev_pass));

-- 3. A page visit is a few short words, and never in someone else's name.
alter policy "page_views: anyone can insert" on public.void_page_views
  with check (path like '/%' and char_length(path) <= 200 and char_length(coalesce(referrer, '')) <= 120 and char_length(visitor_hash) <= 64
    and char_length(coalesce(device, '')) <= 20 and char_length(coalesce(country, '')) <= 8 and (user_id is null or user_id = auth.uid()));

-- 4. Settings used to have a box for an AI key. Nothing used it and the box is gone, so what was saved in it goes too.
--    The rest of a member's settings stays as it is.
update public.profiles set app_settings = app_settings - 'ai' where app_settings -> 'ai' is not null;

commit;
