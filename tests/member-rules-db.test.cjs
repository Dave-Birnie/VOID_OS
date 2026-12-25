// The database rules for members, tried on a database in memory that is built from the files in this repository.
// Needs PGlite, which isn't part of the site: PGLITE_MODULE=/path/to/node_modules/@electric-sql/pglite node --test tests/member-rules-db.test.cjs
const assert = require("node:assert/strict"), test = require("node:test"), fs = require("node:fs"), path = require("node:path");
let PGlite;
try { ({ PGlite } = require(process.env.PGLITE_MODULE || "@electric-sql/pglite")); } catch (error) { if (process.env.PGLITE_MODULE) throw error; }

const id = (n) => "00000000-0000-4000-8000-" + String(n).padStart(12, "0");
const [ADMIN, MEMBER, OTHER] = [1, 2, 3].map(id);
const MIGRATIONS = path.join("supabase", "migrations"), RULES = fs.readFileSync(path.join(MIGRATIONS, "20261225203400_member_rules.sql"), "utf8");

async function build() {
  const db = new PGlite();
  // What Supabase brings along, and the two tables that were made there by hand.
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create schema storage;
    create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb default '{}'::jsonb);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claims', true)::json ->> 'sub', '')::uuid $$;
    create function auth.role() returns text language sql stable as $$ select coalesce(current_setting('request.jwt.claims', true)::json ->> 'role', 'anon') $$;
    create table storage.buckets(id text primary key, name text, public boolean); create table storage.objects(id uuid, bucket_id text, name text, owner uuid);
    create function storage.foldername(name text) returns text[] language sql immutable as $$ select string_to_array(name, '/') $$; alter table storage.objects enable row level security;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role; alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
    grant usage on schema public, auth, storage to anon, authenticated, service_role;`);
  await db.exec(fs.readFileSync(path.join("src", "lib", "db", "schema.sql"), "utf8"));
  await db.exec(`create table public.blog_posts(id uuid primary key default gen_random_uuid(), slug text unique not null, title text not null, excerpt text, cover_emoji text, content_md text not null default '',
      tags text[] default '{}', seo_description text, published boolean not null default false, created_at timestamptz default now(), updated_at timestamptz default now());
    create table public.void_waitlist(id uuid primary key default gen_random_uuid(), email text unique, name text);`);
  for (const file of fs.readdirSync(MIGRATIONS).sort()) await db.exec(fs.readFileSync(path.join(MIGRATIONS, file), "utf8"));
  for (const [who, name] of [[ADMIN, "Alex"], [MEMBER, "Jordan"], [OTHER, "Sam"]])
    await db.query("insert into auth.users(id, email, raw_user_meta_data) values ($1, $2, $3)", [who, name.toLowerCase() + "@example.invalid", { full_name: name }]);
  await db.query("update public.profiles set role = 'admin' where id = $1", [ADMIN]);
  await db.exec("insert into public.devlogs(title, slug, content_md, is_locked) values ('Open', 'open', 'A made-up entry.', false), ('Locked', 'locked', 'Another one.', true);");
  return db;
}
/** Runs a statement as a visitor or as somebody who is signed in. */
const as = (db, who, sql, args = []) => db.transaction(async (t) => {
  await t.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(who ? { sub: who, role: "authenticated" } : { role: "anon" })]);
  await t.exec("set local role " + (who ? "authenticated" : "anon"));
  return t.query(sql, args);
});
const profile = async (db, who) => (await db.query("select * from public.profiles where id = $1", [who])).rows[0];

test("the database rules for members", { skip: PGlite ? false : "Provide PGLITE_MODULE for a database in memory" }, async (t) => {
  const db = await build();
  try {
    await t.test("members change their own details, and only their own", async () => {
      const mine = await as(db, MEMBER, "update public.profiles set full_name = 'Jordan Lee', handle = 'jordan', bio = 'Hello', website_url = 'https://example.com', app_settings = '{\"theme\":\"light\"}' where id = $1", [MEMBER]);
      assert.equal(mine.affectedRows, 1);
      assert.equal((await as(db, MEMBER, "update public.profiles set bio = 'Not mine' where id = $1", [OTHER])).affectedRows, 0);
      assert.equal((await as(db, null, "update public.profiles set bio = 'Nobody' where id = $1", [MEMBER])).affectedRows, 0);
      assert.equal((await as(db, MEMBER, "select id from public.profiles")).rows.length, 1);
    });

    await t.test("nobody gives themselves what has to be earned, paid for or set by an admin", async () => {
      const before = await profile(db, MEMBER);
      const tries = { role: "'admin'", email: "'somebody@example.invalid'", has_dev_pass: "true", is_founding_backer: "true", early_access: "true", ai_subscription_active: "true",
        monthly_token_limit: "9000000", monthly_tokens_used: "-5", extra_token_credits: "1000000", referral_code: "'MINE1234'", referred_by: `'${OTHER}'`, created_at: "'2020-01-01'" };
      for (const [column, value] of Object.entries(tries)) await assert.rejects(as(db, MEMBER, `update public.profiles set ${column} = ${value} where id = $1`, [MEMBER]), /cannot be changed here|row-level security/, column);
      assert.deepEqual(await profile(db, MEMBER), before);
    });

    await t.test("a link in a profile is a web address", async () => {
      for (const column of ["website_url", "x_url", "github_url", "youtube_url", "avatar_url"]) {
        await assert.rejects(as(db, MEMBER, `update public.profiles set ${column} = 'javascript:void(0)' where id = $1`, [MEMBER]), /has to start with https/, column);
        await as(db, MEMBER, `update public.profiles set ${column} = '' where id = $1`, [MEMBER]);
      }
    });

    await t.test("an admin gives and takes a Dev Pass, and ten friends earn one", async () => {
      for (const value of [true, false]) { await as(db, ADMIN, "update public.profiles set has_dev_pass = $2 where id = $1", [OTHER, value]); assert.equal((await profile(db, OTHER)).has_dev_pass, value); }
      for (let n = 20; n < 30; n++) { await db.query("insert into auth.users(id, email) values ($1, $2)", [id(n), `friend${n}@example.invalid`]); await db.query("update public.profiles set referred_by = $2 where id = $1", [id(n), MEMBER]); }
      await as(db, MEMBER, "select public.evaluate_badges($1)", [MEMBER]);
      assert.equal((await profile(db, MEMBER)).has_dev_pass, true);
    });

    await t.test("a locked dev log opens for the admin and for members with a Dev Pass", async () => {
      const sees = async (who) => (await as(db, who, "select slug from public.devlogs order by slug")).rows.map((r) => r.slug);
      assert.deepEqual([await sees(null), await sees(OTHER)], [["open"], ["open"]]);
      assert.deepEqual([await sees(MEMBER), await sees(ADMIN)], [["locked", "open"], ["locked", "open"]]);
    });

    await t.test("a page visit is a few short words, and never in someone else's name", async () => {
      const visit = (who, changes = {}) => { const v = { path: "/apps", referrer: "www.example.com", visitor_hash: "a".repeat(64), device: "phone", country: "CA", user_id: null, ...changes };
        return as(db, who, "insert into public.void_page_views(path, referrer, visitor_hash, device, country, user_id) values ($1, $2, $3, $4, $5, $6)", [v.path, v.referrer, v.visitor_hash, v.device, v.country, v.user_id]); };
      await visit(null); await visit(MEMBER, { user_id: MEMBER, referrer: null });
      for (const [who, changes] of [[null, { path: "apps" }], [null, { path: "/" + "a".repeat(200) }], [null, { referrer: "a".repeat(121) }], [null, { visitor_hash: "a".repeat(65) }], [null, { device: "a".repeat(21) }],
        [null, { country: "a".repeat(9) }], [null, { user_id: MEMBER }], [OTHER, { user_id: MEMBER }]]) await assert.rejects(visit(who, changes), /row-level security/, JSON.stringify(changes).slice(0, 60));
    });

    await t.test("the rules can be run again, and leave everything as it is", async () => {
      await db.query("update public.profiles set app_settings = $2 where id = $1", [OTHER, { theme: "dark", ai: { key: "made-up" } }]);
      const before = await profile(db, MEMBER);
      await db.exec(RULES);
      assert.deepEqual(await profile(db, MEMBER), before);
      assert.deepEqual((await profile(db, OTHER)).app_settings, { theme: "dark" });
    });
  } finally { await db.close(); }
});
