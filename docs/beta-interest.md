# Archived self-hosted beta interest intake

Beta recruitment is retired. Public launch notifications use the **existing** Kickstarter waitlist (`void_waitlist`) only. Old /beta links redirect to /kickstarter#waitlist, and POST /api/beta-interest returns 410 without reading a submitted body or writing any row.

The original beta migration is retained unchanged as historical schema. Existing records, consent version/timestamps, RLS and private read-only /admin/beta archive are preserved. **Do not copy beta consent or contacts into the Kickstarter waitlist or use them for launch notifications.** No new schema is required.

If the historical beta migration was applied to the marketing site's live database, its registration RPC would still be directly callable through Supabase independently of this web route. After verifying the public redirect and the correct marketing-site project, an authorized database owner can apply the reviewed permission-only migration supabase/migrations/20261224133729_retire_beta_interest_signup.sql. It is transactional, skips absent functions, and includes narrow rollback grants in comments. Its effect for existing functions is:

```
revoke execute on function public.register_void_beta_interest(text,text,text,text,boolean,text) from public, anon, authenticated;
revoke execute on function public.void_beta_interest_available() from public, anon, authenticated;
revoke execute on function void_beta_private.register_interest(text,text,text,text,boolean,text) from public, anon, authenticated;
```

This is a permission-only shutdown, not a schema creation, deletion, or change to existing consent. Do not apply the old beta migration merely to revoke functions that do not exist. Do not open the intake again without fresh user authorization.
