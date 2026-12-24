# Self-hosted beta interest intake

Public URL: /beta. Private admin review: /admin/beta. This is a separate contact purpose, not the existing Kickstarter waitlist, not a tester assignment or download. Interest is collected in a distinct table after explicit beta-contact consent; review only after critical Builder fixes, install validation and preparation are complete. The registration response does not send an email or mark anyone as a tester. Duplicate submissions are idempotent and do not overwrite records.

## Safe deploy sequence
1. Merge and deploy code after review; /beta initially shows a truthful "not open yet" state if the new availability RPC is unavailable. No new secret or environment variable is required. It uses the existing `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` for the limited RPC.
2. Identify the **correct marketing-site Supabase project** with the existing public `void_waitlist`, `profiles`, `blog_posts` and existing `public.is_admin()` function. Do not use the similarly named portfolio or Marketing Guru projects. Apply only `supabase/migrations/20261224013827_void_beta_interest.sql` through the authorized SQL Editor/migration workflow. It is transactional and additive; it does not read, copy, or alter existing waitlist signups. The migration's availability RPC makes signup open after migration. Keep the dedicated void_beta_private schema out of the Data API exposed schemas.
3. Verify new RLS and grants in a staging/test database first (see tests). On production verify schema/RLS/availability without a fake test signup or reading/exporting the old waitlist.
4. Verify /beta now shows form; signed-in admin /admin/beta is private and returns real opt-ins only. Do not send tester invitations until the critical fixes are complete, and do not use the ordinary Kickstarter list as a tester list.
5. To pause intake, revoke anon/authenticated execute on the public registration/availability RPCs and the private registration helper; the page then closes and admin records remain. Reopening requires reviewing and restoring only those grants. No contact records need to be deleted to pause intake.

## Data and security
- Public registration accepts email, optional first name, optional install environment, explicit boolean consent and consent version `beta-contact-v1`. Timestamp is DB-generated; validated at API and DB. Contact is for beta/testing logistics only, not future marketing. No existing signup is imported.
- Table `void_beta_interest` uses explicit grants and RLS (authenticated admins only can read via existing `is_admin()`). Anonymous and ordinary signed-in roles have no direct INSERT, UPDATE or DELETE. No emails, rows, count or duplicate status are returned from the public API.
- The public registration RPC is SECURITY INVOKER. Its narrow SECURITY DEFINER helper is in a dedicated unexposed schema, verifies signed request role/uid and all input, has fixed search_path and only performs the bounded throttle + idempotent INSERT. It grants no direct table access. No broad service-role key is used.
- All clients, including direct RPC callers, share global 30 validated requests/hr and 120/day; expired aggregate buckets are cleaned on intake. No IPs/UA or email hashes are recorded in throttle. The form includes a honeypot; server validates JSON size/origin, and the database independently validates consent and input. This is a small-cohort abuse guard, not comprehensive CAPTCHA/DDoS protection: a determined bot could consume the public global allowance. No CAPTCHA or external tracking introduced.

## Local verification
- `node --test tests/beta-interest.test.cjs`
- Install pinned PGlite in an isolated temporary directory (not in the repository), then `PGLITE_MODULE=/tmp/voidos-beta-pglite/node_modules/@electric-sql/pglite node --test tests/beta-interest-db.test.cjs`. The isolated fixture includes anon/auth roles, existing waitlist sample and admin predicate.
- `npx tsc --noEmit && npm run build`

