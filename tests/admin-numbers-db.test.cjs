// The waitlist for the admin and the numbers behind Analytics, tried on a database in memory with made-up visits.
// tests/helpers/database.cjs says what it needs.
const assert = require("node:assert/strict"), test = require("node:test");
const { ADMIN, MEMBER, OTHER, as, build, migration, skip } = require("./helpers/database.cjs"), { load } = require("./helpers/load.cjs"), { CAME_FROM } = require("./helpers/came-from.cjs");

const report = async (db, asked = {}, who = ADMIN) => {
  const given = { p_from: "2026-03-07", p_to: "2026-03-09", p_before: "2026-03-04", ...asked }, names = Object.keys(given);
  return (await as(db, who, `select public.analytics_report(${names.map((n, i) => `${n} => $${i + 1}`)}) as r`, Object.values(given))).rows[0].r;
};
const list = (rows, what = "visitors") => Object.fromEntries(rows.map((r) => [r.name, r[what]]));

// March 8, 2026 has only 23 hours in Toronto: the clocks go forward. The times are UTC.
const VISITS = [
  ["one", "2026-03-07T15:00Z", "/", "youtube.com", "mobile", "CA"], ["one", "2026-03-07T15:05Z", "/kickstarter", "youtube.com", "mobile", "CA"],
  ["two", "2026-03-08T04:30Z", "/blog/a", "www.google.com", "desktop", "US"], // March 7, 11:30 PM
  ["three", "2026-03-09T03:30Z", "/", null, "mobile", "CA"], ["three", "2026-03-09T03:40Z", "/kickstarter", "t.co", "mobile", "CA"], // March 8, 11:30 PM
  ["four", "2026-03-09T04:10Z", "/", "", "desktop", null], // March 9, 0:10 AM
  ["admin", "2026-03-08T15:00Z", "/", "linkedin.com", "desktop", "CA"], ["admin", "2026-03-08T15:10Z", "/admin", null, "desktop", "CA", ADMIN],
  ["old", "2026-03-05T12:00Z", "/", null, "mobile", "CA"], ["older", "2026-03-04T04:59Z", "/", null, "mobile", "CA"], // The second one is March 3, 11:59 PM.
  ["late", "2026-03-10T04:00Z", "/", null, "mobile", "CA"], // March 10, midnight
];

test("the numbers for the admin", { skip }, async (t) => {
  const db = await build();
  try {
    for (const [who, at, path, from, device, country, user = null] of VISITS)
      await db.query("insert into public.void_page_views(visitor_hash, created_at, path, referrer, device, country, user_id) values ($1, $2, $3, $4, $5, $6, $7)", [who, at, path, from, device, country, user]);
    for (const [email, at, source] of [["a", "2026-03-07T16:00Z", "youtube.com"], ["b", "2026-03-09T03:59Z", null], ["c", "2026-03-06T12:00Z", "t.co"]])
      await db.query("insert into public.void_waitlist(email, created_at, source) values ($1, $2, $3)", [email + "@example.invalid", at, source]);
    for (const [who, at, by] of [[ADMIN, "2026-01-10", null], [MEMBER, "2026-03-05", null], [OTHER, "2026-03-08T12:00Z", MEMBER]])
      await db.query("update public.profiles set created_at = $2, referred_by = $3 where id = $1", [who, at, by]);

    await t.test("only an admin gets them", async () => {
      for (const who of [null, MEMBER]) await assert.rejects(report(db, {}, who), /permission denied|admin only/);
    });

    await t.test("totals, and the period before", async () => {
      const r = await report(db);
      assert.deepEqual(r.totals, { visitors: 4, views: 6, joined: 2, accounts: 1 });
      assert.deepEqual(r.before, { visitors: 1, views: 1, joined: 1, accounts: 1 });
      assert.deepEqual([r.from, r.to, r.before_from, r.one_page, r.members.all, r.members.invited], ["2026-03-07", "2026-03-09", "2026-03-04", 2, 3, 1]);
      assert.equal((await report(db, { p_before: null })).before, null);
    });

    await t.test("a day goes from midnight to midnight in Toronto, also when the clocks change", async () => {
      const r = await report(db);
      assert.deepEqual(r.series.map((s) => [s.at.slice(0, 10), s.visitors, s.views, s.joined, s.accounts]), [["2026-03-07", 2, 3, 1, 0], ["2026-03-08", 1, 2, 1, 1], ["2026-03-09", 1, 1, 0, 0]]);
      assert.deepEqual(r.series.map((s) => [s.before.at.slice(0, 10), s.before.visitors, s.before.joined, s.before.accounts]), [["2026-03-04", 0, 0, 1], ["2026-03-05", 1, 0, 0], ["2026-03-06", 0, 1, 0]]);
    });

    await t.test("hours, weeks and months add up to the same", async () => {
      const day = await report(db, { p_from: "2026-03-08", p_to: "2026-03-08", p_before: "2026-03-07", p_step: "hour" });
      assert.equal(day.series.length, 24);
      assert.deepEqual(day.series.filter((s) => s.views).map((s) => [s.at.slice(11), s.visitors, s.views]), [["23:00", 1, 2]]);
      assert.deepEqual(day.series.filter((s) => s.before.views).map((s) => [s.before.at.slice(11), s.before.views]), [["10:00", 2], ["23:00", 1]]);
      for (const [p_step, p_from, p_before, many] of [["week", "2026-03-02", "2026-02-02", 4], ["month", "2026-01-01", "2025-01-01", 12]]) {
        const r = await report(db, { p_step, p_from, p_before, p_to: p_step === "week" ? "2026-03-29" : "2026-12-31" });
        assert.equal(r.series.length, many);
        assert.equal(r.series.reduce((n, s) => n + s.views, 0), r.totals.views);
      }
    });

    await t.test("everything there is, without a first day", async () => {
      const r = await report(db, { p_from: null, p_before: null, p_step: "month" });
      assert.equal(r.from, "2026-01-01");
      assert.deepEqual([r.totals.visitors, r.totals.joined, r.totals.accounts, r.series[0].before], [6, 3, 3, null]);
    });

    await t.test("each visitor counts once, for the first place they came from", async () => {
      const r = await report(db);
      assert.deepEqual(list(r.sources), { "": 1, "t.co": 1, "www.google.com": 1, "youtube.com": 1 });
      assert.deepEqual(list(r.joined_from, "joined"), { "": 1, "youtube.com": 1 });
      assert.deepEqual([list(r.countries), list(r.devices)], [{ CA: 2, US: 1, "": 1 }, { mobile: 2, desktop: 2 }]);
      assert.deepEqual([list(r.pages), list(r.pages, "views")], [{ "/": 3, "/kickstarter": 2, "/blog/a": 1 }, { "/": 3, "/kickstarter": 2, "/blog/a": 1 }]);
      assert.deepEqual(list(r.arrived), { "/": 3, "/blog/a": 1 });
      assert.deepEqual(r.hours, [{ day: 1, part: 0, visitors: 1 }, { day: 6, part: 3, visitors: 1 }, { day: 6, part: 7, visitors: 1 }, { day: 7, part: 7, visitors: 1 }]);
    });

    await t.test("a choice narrows everything down", async () => {
      const short = async (asked) => { const { totals: n } = await report(db, asked); return [n.visitors, n.views, n.joined]; };
      assert.deepEqual(await short({ p_source: "(^|\\.)youtube\\.com$" }), [1, 2, 1]);
      assert.deepEqual(await short({ p_source: "" }), [1, 1, 1]);
      assert.deepEqual((await short({ p_country: "CA" })).slice(0, 2), [2, 4]);
      assert.deepEqual((await short({ p_country: "" })).slice(0, 2), [1, 1]);
      assert.deepEqual((await short({ p_device: "desktop", p_country: "US" })).slice(0, 2), [1, 1]);
      const page = await report(db, { p_page: "/kickstarter" });
      assert.deepEqual([page.totals.visitors, page.totals.views, list(page.pages)], [2, 2, { "/": 2, "/kickstarter": 2 }]);
      assert.deepEqual(page.series.map((s) => s.views), [1, 1, 0]);
    });

    await t.test("an admin's own visits are left out, also from before signing in that day", async () => {
      const r = await report(db, { p_mine: true });
      assert.deepEqual([r.totals.visitors, r.totals.views, list(r.sources)["linkedin.com"], list(r.pages)["/admin"]], [5, 8, 1, 1]);
    });

    await t.test("a period that isn't over is compared with the same part of the one before", async () => {
      const today = (await db.query("select (now() at time zone 'America/Toronto')::date::text as d")).rows[0].d;
      const at = async (who, back) => db.query("insert into public.void_page_views(visitor_hash, path, created_at) values ($1, '/', now() - $2::interval)", [who, back]);
      await at("now", "1 minute"); await at("same time yesterday", "1 day 1 minute"); await at("later yesterday", "1 day -1 minute");
      const day = new Date(today + "T00:00Z"), back = (n) => new Date(day - n * 864e5).toISOString().slice(0, 10);
      const week = await report(db, { p_from: back(6), p_to: today, p_before: back(13) });
      assert.equal(week.totals.visitors, 3);
      const r = await report(db, { p_from: today, p_to: today, p_before: back(1), p_step: "hour" });
      assert.ok(r.before.visitors <= 1, "what happened later yesterday is left out");
      assert.equal(r.here_now, 1);
    });

    await t.test("the names on the page and the filter in the database mean the same visitors", async () => {
      const { channelName, channelPattern } = load("src/lib/channels.ts"), sources = Object.keys(CAME_FROM), names = [...new Set(Object.values(CAME_FROM))];
      for (const name of names.filter((n) => channelPattern(n))) {
        const { rows } = await db.query("select s from unnest($1::text[]) as s where s ~* $2", [sources, channelPattern(name)]);
        assert.deepEqual(rows.map((r) => r.s).sort(), sources.filter((s) => channelName(s) === name).sort(), name);
      }
    });

    await t.test("odd questions are refused", async () => {
      for (const asked of [{ p_step: "century" }, { p_to: "2026-03-01" }, { p_from: "1900-01-01" }, { p_source: "(" }]) await assert.rejects(report(db, asked), /unknown|invalid regular expression/, JSON.stringify(asked));
    });

    await t.test("the admin reads the waitlist and takes people off it, nobody else", async () => {
      const read = async (who) => (await as(db, who, "select email from public.void_waitlist order by email")).rows.map((r) => r.email[0]);
      assert.deepEqual([await read(ADMIN), await read(MEMBER), await read(null)], [["a", "b", "c"], [], []]);
      for (const [who, gone] of [[MEMBER, 0], [null, 0], [ADMIN, 1]]) assert.equal((await as(db, who, "delete from public.void_waitlist where email = 'c@example.invalid'")).affectedRows, gone);
      assert.equal((await as(db, ADMIN, "update public.void_waitlist set name = 'Changed'")).affectedRows, 0);
    });

    await t.test("anyone can join, with a short note on where they came from", async () => {
      await as(db, null, "insert into public.void_waitlist(email, name, source) values ('d@example.invalid', 'Dana', 'instagram')");
      await assert.rejects(as(db, null, "insert into public.void_waitlist(email, source) values ('e@example.invalid', $1)", ["x".repeat(121)]), /void_waitlist_source_length/);
    });

    await t.test("the script can be run again, and leaves everything as it is", async () => {
      const before = [await report(db), (await db.query("select * from public.void_waitlist order by email")).rows];
      await db.exec(migration("20261225210000_admin_waitlist_and_numbers.sql"));
      assert.deepEqual([await report(db), (await db.query("select * from public.void_waitlist order by email")).rows], before);
    });
  } finally { await db.close(); }
});

test("a waiting list without dates gets them, for new people only", { skip }, async () => {
  const db = await build({ waitlist: "id uuid default gen_random_uuid()" });
  try {
    await db.exec("insert into public.void_waitlist(email, created_at) values ('from before@example.invalid', null); insert into public.void_waitlist(email) values ('new@example.invalid');");
    const { rows } = await as(db, ADMIN, "select email, created_at is not null as dated from public.void_waitlist order by email");
    assert.deepEqual(rows.map((r) => r.dated), [false, true]);
    assert.equal((await report(db, { p_from: null, p_before: null, p_to: new Date(Date.now() + 864e5).toISOString().slice(0, 10), p_step: "month" })).totals.joined, 1);
  } finally { await db.close(); }
});

test("the time somebody joined is taken over from a column with another name", { skip }, async () => {
  const db = await build({ waitlist: "joined_at timestamptz default now()", people: "insert into public.void_waitlist(email, joined_at) values ('a@example.invalid', '2026-12-01T12:00Z')" });
  try { assert.equal((await db.query("select created_at::text as at from public.void_waitlist")).rows[0].at.slice(0, 13), "2026-12-01 12"); } finally { await db.close(); }
});

test("nothing is changed when the waiting list has no rules", { skip }, async () => {
  const db = await build({ stop: "20261225210000" });
  try {
    await db.exec("alter table public.void_waitlist disable row level security");
    await assert.rejects(db.exec(migration("20261225210000_admin_waitlist_and_numbers.sql")), /Nothing was changed\. Missing here: row level security on void_waitlist\./);
    await db.exec("rollback");
    assert.equal((await db.query("select count(*)::int as n from information_schema.columns where table_name = 'void_waitlist' and column_name = 'source'")).rows[0].n, 0);
  } finally { await db.close(); }
});
