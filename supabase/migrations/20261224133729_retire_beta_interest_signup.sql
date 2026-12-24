-- Retire the old public beta intake without touching any contact record,
-- consent, schema, waitlist, or admin SELECT policy. This is permission-only.
-- Apply AFTER the marketing site redirects legacy /beta links.
begin;

do $$
begin
  if to_regprocedure('public.register_void_beta_interest(text,text,text,text,boolean,text)') is not null then
    revoke execute on function public.register_void_beta_interest(text,text,text,text,boolean,text) from public, anon, authenticated;
  end if;
  if to_regprocedure('public.void_beta_interest_available()') is not null then
    revoke execute on function public.void_beta_interest_available() from public, anon, authenticated;
  end if;
  if to_regnamespace('void_beta_private') is not null then
    if to_regprocedure('void_beta_private.register_interest(text,text,text,text,boolean,text)') is not null then
      revoke execute on function void_beta_private.register_interest(text,text,text,text,boolean,text) from public, anon, authenticated;
    end if;
  end if;
end;
$$;

commit;

-- Reversal, only after a new explicit decision to recruit beta testers and
-- review the web intake again. Restore the original narrow grants only:
-- grant execute on function public.register_void_beta_interest(text,text,text,text,boolean,text) to anon, authenticated;
-- grant execute on function public.void_beta_interest_available() to anon, authenticated;
-- grant execute on function void_beta_private.register_interest(text,text,text,text,boolean,text) to anon, authenticated;
-- Never restore EXECUTE to PUBLIC or grant direct contact writes.

