-- Additive beta-interest intake. No existing waitlist rows are read, copied, changed
-- or enrolled. The public RPC returns only a generic outcome, never contact data.
begin;

create table public.void_beta_interest (
  email text primary key check (
    email = lower(btrim(email)) and char_length(email) between 6 and 254
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' and email !~ '[[:cntrl:]]'
  ),
  name text check (name is null or (name = btrim(name) and char_length(name) between 1 and 80 and name !~ '[[:cntrl:]]')),
  install_environment text check (install_environment is null or install_environment in ('shared-hosting','local','vps','unsure')),
  consent_version text not null check (consent_version = 'beta-contact-v1'),
  consent_at timestamptz not null default statement_timestamp()
);

create index void_beta_interest_consent_at_idx on public.void_beta_interest (consent_at desc);
alter table public.void_beta_interest enable row level security;
revoke all on table public.void_beta_interest from public, anon, authenticated;
grant select on table public.void_beta_interest to authenticated;
create policy "beta interest: admin review only"
  on public.void_beta_interest for select to authenticated
  using ((select public.is_admin()));

-- This dedicated schema is not a Data API exposed schema. It holds only the
-- bounded aggregate throttle and the helper with necessary narrow privileges.
create schema void_beta_private;
revoke all on schema void_beta_private from public, anon, authenticated;
grant usage on schema void_beta_private to anon, authenticated;

create table void_beta_private.rate_buckets (
  bucket_kind text not null check (bucket_kind in ('hour','day')),
  bucket_start timestamp without time zone not null,
  attempts integer not null check (attempts > 0),
  primary key (bucket_kind,bucket_start)
);
alter table void_beta_private.rate_buckets enable row level security;
revoke all on table void_beta_private.rate_buckets from public, anon, authenticated;

-- Genuine privileged boundary: interest intake must insert without exposing
-- direct INSERT or SELECT on contact records. The unexposed function validates
-- both the verified PostgREST request role/uid and all caller-supplied values.
-- It performs one insert only into our dedicated tables. It never delegates
-- SQL, returns a row, reads waitlist data, or changes a duplicate record.
create function void_beta_private.register_interest(
  p_email text, p_name text, p_install_environment text,
  p_consent_version text, p_consent boolean, p_website text
) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  claims jsonb;
  request_role text;
  normalized_email text;
  normalized_name text;
  hour_start timestamp without time zone;
  day_start timestamp without time zone;
begin
  claims := coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb;
  request_role := claims->>'role';
  -- Anonymous signup intentionally permits a null uid only for the signed
  -- anon role. Signed-in callers must have a real auth uid. No other role is
  -- accepted, even if granted execute accidentally in future.
  if request_role is null
     or request_role not in ('anon','authenticated')
     or (request_role = 'anon' and auth.uid() is not null)
     or (request_role = 'authenticated' and auth.uid() is null)
  then return 'invalid'; end if;

  normalized_email := lower(btrim(p_email));
  normalized_name := nullif(btrim(p_name), '');
  if p_consent is distinct from true
     or p_consent_version is distinct from 'beta-contact-v1'
     or p_website is distinct from ''
     or normalized_email is null
     or char_length(normalized_email) not between 6 and 254
     or normalized_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
     or normalized_email ~ '[[:cntrl:]]'
     or (normalized_name is not null and (char_length(normalized_name) > 80 or normalized_name ~ '[[:cntrl:]]'))
     or (p_install_environment is not null and p_install_environment not in ('shared-hosting','local','vps','unsure'))
  then return 'invalid'; end if;

  -- Global limits are deliberate and cannot be bypassed by changing IP/header.
  -- Intended for a small volunteer cohort, not high-volume public enrollment.
  -- No IP, device or email is recorded in the throttle. Serializes only this
  -- short intake transaction, protecting concurrent users and both windows.
  perform pg_catalog.pg_advisory_xact_lock(18645172, 1);
  hour_start := date_trunc('hour', timezone('UTC', statement_timestamp()));
  day_start := date_trunc('day', timezone('UTC', statement_timestamp()));

  delete from void_beta_private.rate_buckets
    where bucket_start < day_start - interval '2 days';

  if exists (select 1 from void_beta_private.rate_buckets
     where (bucket_kind='hour' and bucket_start=hour_start and attempts >= 30)
        or (bucket_kind='day' and bucket_start=day_start and attempts >= 120)) then
    return 'rate_limited';
  end if;

  insert into void_beta_private.rate_buckets(bucket_kind,bucket_start,attempts)
    values ('hour',hour_start,1),('day',day_start,1)
    on conflict (bucket_kind,bucket_start) do update
    set attempts=void_beta_private.rate_buckets.attempts + 1;

  insert into public.void_beta_interest(email,name,install_environment,consent_version)
    values (normalized_email, normalized_name,p_install_environment,p_consent_version)
    on conflict (email) do nothing;

  -- No differentiation between new and existing records (no enumeration).
  return 'accepted';
end;
$$;

revoke all on function void_beta_private.register_interest(text,text,text,text,boolean,text) from public, anon, authenticated;
grant execute on function void_beta_private.register_interest(text,text,text,text,boolean,text) to anon, authenticated;

-- Public RPC is SECURITY INVOKER, delegating only to the guarded unexposed
-- helper. Anon/authenticated roles have no direct insert/read of contact rows.
create function public.register_void_beta_interest(
  p_email text, p_name text, p_install_environment text,
  p_consent_version text, p_consent boolean, p_website text
) returns text
language sql
security invoker
set search_path = ''
as $$
  select void_beta_private.register_interest(p_email,p_name,p_install_environment,p_consent_version,p_consent,p_website);
$$;
revoke all on function public.register_void_beta_interest(text,text,text,text,boolean,text) from public, anon, authenticated;
grant execute on function public.register_void_beta_interest(text,text,text,text,boolean,text) to anon, authenticated;

-- Presence of this RPC indicates the whole transactional migration exists.
-- It reads no contact data and exposes no count.
create function public.void_beta_interest_available()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$ select true $$;
revoke all on function public.void_beta_interest_available() from public, anon, authenticated;
grant execute on function public.void_beta_interest_available() to anon, authenticated;

commit;

