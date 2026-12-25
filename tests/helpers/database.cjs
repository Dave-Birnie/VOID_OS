// The site's database in memory, built from the files in this repository, for the tests that end in -db.test.cjs.
// Needs PGlite, which isn't part of the site: PGLITE_MODULE=/path/to/node_modules/@electric-sql/pglite node --test tests/*-db.test.cjs
const fs = require("node:fs"), path = require("node:path");
let PGlite;
try { ({ PGlite } = require(process.env.PGLITE_MODULE || "@electric-sql/pglite")); } catch (error) { if (process.env.PGLITE_MODULE) throw error; }

const id = (n) => "00000000-0000-4000-8000-" + String(n).padStart(12, "0");
const [ADMIN, MEMBER, OTHER] = [1, 2, 3].map(id);
const MIGRATIONS = path.join("supabase", "migrations"), migration = (file) => fs.readFileSync(path.join(MIGRATIONS, file), "utf8");

/** @param {{ waitlist?: string, people?: string, stop?: string }} [made] waitlist: further columns of the waiting list, which was made in Supabase by hand. people: who is on it already. stop: the first migration that isn't run. */
async function build({ waitlist = "id uuid primary key default gen_random_uuid(), created_at timestamptz default now()", people = "", stop = "~" } = {}) {
  const db = new PGlite();
  // What Supabase brings along, and the two tables that were made there by hand.
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create schema storage;
    create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb default '{}'::jsonb);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claims', true)::json ->> 'sub', '')::uuid $$;
    create function auth.role() returns text language sql stable as $$ select coalesce(current_setting('request.jwt.claims', true)::json ->> 'role', 'anon') $$;
    create table storage.buckets(id text primary key, name text, public boolean); create table storage.objects(id uuid, bucket_id text, name text, owner uuid);
    create function storage.foldername(name text) returns text[] language sql immutable as $$ select string_to_array(name, '/') $$; alter table storage.objects enable row level security;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role; alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
    alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
    grant usage on schema public, auth, storage to anon, authenticated, service_role;`);
  await db.exec(fs.readFileSync(path.join("src", "lib", "db", "schema.sql"), "utf8"));
  await db.exec(`create table public.blog_posts(id uuid primary key default gen_random_uuid(), slug text unique not null, title text not null, excerpt text, cover_emoji text, content_md text not null default '',
      tags text[] default '{}', seo_description text, published boolean not null default false, created_at timestamptz default now(), updated_at timestamptz default now());
    create table public.void_waitlist(email text unique not null, name text, ${waitlist}); alter table public.void_waitlist enable row level security;
    create policy "anyone can join" on public.void_waitlist for insert with check (true); ${people}`);
  for (const file of fs.readdirSync(MIGRATIONS).sort()) if (file < stop) await db.exec(migration(file));
  for (const [who, name] of [[ADMIN, "Alex"], [MEMBER, "Jordan"], [OTHER, "Sam"]])
    await db.query("insert into auth.users(id, email, raw_user_meta_data) values ($1, $2, $3)", [who, name.toLowerCase() + "@example.invalid", { full_name: name }]);
  await db.query("update public.profiles set role = 'admin' where id = $1", [ADMIN]);
  return db;
}

/** Runs a statement as a visitor (null) or as somebody who is signed in. */
const as = (db, who, sql, args = []) => db.transaction(async (t) => {
  await t.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(who ? { sub: who, role: "authenticated" } : { role: "anon" })]);
  await t.exec("set local role " + (who ? "authenticated" : "anon"));
  return t.query(sql, args);
});

module.exports = { ADMIN, MEMBER, OTHER, as, build, id, migration, skip: PGlite ? false : "Provide PGLITE_MODULE for a database in memory" };
