// Run from repo root with PGLITE_MODULE=/path/to/node_modules/@electric-sql/pglite
// Optional external test-only dependency, installed in a disposable temp directory.
const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
let PGlite;
try { ({ PGlite } = require(process.env.PGLITE_MODULE || "@electric-sql/pglite")); }
catch (error) { if (process.env.PGLITE_MODULE) throw error; }

const migration = fs.readFileSync(path.join("supabase", "migrations", "20261224013827_void_beta_interest.sql"), "utf8");
const adminUid = "5f85f1dc-2ac0-44e8-9a32-e7b2d568dd07";
const memberUid = "c0fa3d6e-7b63-4cf7-851a-26670c4e1769";

async function dbFixture() {
  const db = new PGlite();
  await db.exec(
    "create role anon; create role authenticated; create schema auth; " +
    "grant usage on schema auth to anon, authenticated; " +
    "create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'sub' $$;" // replaced below with cast
      .replace("select nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'sub'", "select (nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'sub')::uuid") +
    "create function public.is_admin() returns boolean language sql stable as $$ select coalesce(auth.uid() = '" + adminUid + "'::uuid, false) $$; " +
    "create table public.void_waitlist(email text primary key,name text); insert into public.void_waitlist values ('sample-waitlist@example.invalid','Existing');"
  );
  await db.exec(migration);
  return db;
}
async function claims(db, role, uid) {
  await db.exec("reset role; set role " + role + ";");
  await db.query("select set_config('request.jwt.claims',$1,false)", [JSON.stringify({role,...(uid ? {sub:uid} : {})})]);
}
async function rpc(db, fields = {}) {
  const a = { email:"TEST@Example.invalid ", name:"Volunteer", install:"shared-hosting", version:"beta-contact-v1", consent:true, website:"", ...fields };
  const {rows} = await db.query("select public.register_void_beta_interest($1,$2,$3,$4,$5,$6) as outcome", [a.email,a.name,a.install,a.version,a.consent,a.website]);
  return rows[0].outcome;
}

test("migration: guarded signup/dedupe, admin-only contact read, no waitlist changes, global throttle", { skip: !PGlite ? "Provide PGLITE_MODULE for isolated PostgreSQL fixture" : false }, async () => {
  const db = await dbFixture();
  try {
    await claims(db,"anon");
    assert.equal((await db.query("select public.void_beta_interest_available() as available")).rows[0].available,true);
    assert.equal(await rpc(db,{consent:false}),"invalid");
    assert.equal(await rpc(db,{version:"kickstarter"}),"invalid");
    assert.equal(await rpc(db,{website:"bot"}),"invalid");
    assert.equal(await rpc(db,{email:"no@"}),"invalid");
    assert.equal(await rpc(db,{email:"foo\u0007@example.invalid"}),"invalid");
    assert.equal(await rpc(db,{install:"bad"}),"invalid");
    assert.equal(await rpc(db),"accepted");
    assert.equal(await rpc(db,{name:"Overwrite attempt"}),"accepted");
    await assert.rejects(db.query("select * from public.void_beta_interest"), /permission denied/i);
    await assert.rejects(db.query("insert into public.void_beta_interest(email,consent_version) values ('hijack@example.invalid','beta-contact-v1')"), /permission denied/i);
    await assert.rejects(db.query("select * from void_beta_private.rate_buckets"), /permission denied/i);
    await claims(db,"authenticated",memberUid);
    assert.equal((await db.query("select * from public.void_beta_interest")).rows.length,0);
    await assert.rejects(db.query("update public.void_beta_interest set name='Overwrite'"), /permission denied/i);
    await claims(db,"authenticated",adminUid);
    const stored=(await db.query("select email,name,install_environment,consent_version,consent_at from public.void_beta_interest")).rows;
    assert.equal(stored.length,1);
    assert.equal(stored[0].email,"test@example.invalid");
    assert.equal(stored[0].name,"Volunteer");
    assert.equal(stored[0].consent_version,"beta-contact-v1");
    assert.ok(stored[0].consent_at);
    await db.exec("reset role");
    const original=(await db.query("select email,name from public.void_waitlist")).rows;
    assert.deepEqual(original,[{email:"sample-waitlist@example.invalid", name:"Existing"}]);

    await claims(db,"authenticated");
    assert.equal(await rpc(db,{email:"auth-without-uid@example.invalid"}),"invalid");
    await claims(db,"anon",memberUid);
    assert.equal(await rpc(db,{email:"anon-with-uid@example.invalid"}),"invalid");
    await claims(db,"anon");
    for (let i=0; i<28; i++) assert.equal(await rpc(db), "accepted");
    assert.equal(await rpc(db,{email:"limit@example.invalid"}),"rate_limited");
    await db.exec("reset role; delete from void_beta_private.rate_buckets where bucket_kind='hour'; update void_beta_private.rate_buckets set attempts=120 where bucket_kind='day';");
    await claims(db,"anon");
    assert.equal(await rpc(db,{email:"day-limit@example.invalid"}),"rate_limited");
    await db.exec("reset role");
    assert.equal((await db.query("select count(*)::int as n from public.void_beta_interest")).rows[0].n,1);
  } finally { await db.close(); }
});

