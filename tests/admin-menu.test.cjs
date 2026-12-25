// Run: node --test tests/admin-menu.test.cjs
// The admin area has one frame with the menu, and every page is in it.
const assert = require("node:assert/strict");
const test = require("node:test");
const { existsSync, readdirSync, readFileSync } = require("node:fs");
const { join } = require("node:path");
const { load } = require("./helpers/load.cjs");

const ADMIN = join("src", "app", "admin");
const { PLACES, placesWith } = load(join("src", "components", "admin", "places.ts"));
const { waiting } = load(join("src", "lib", "admin-menu.ts"));
const pages = ["", ...readdirSync(ADMIN).filter((name) => existsSync(join(ADMIN, name, "page.tsx"))).map((name) => "/" + name)];
const all = (numbers) => placesWith(numbers).flatMap((group) => group.places);

test("every admin page is in the menu, once", () => {
  assert.deepEqual(PLACES.flatMap((group) => group.places.map((p) => p.href)).sort(), pages.filter(Boolean).map((p) => "/admin" + p).sort());
  assert.match(readFileSync(join("src", "components", "admin", "Shell.tsx"), "utf8"), /item\("\/admin", "Overview"/);
});

test("every admin page uses the frame, and brings none of its own", () => {
  for (const page of pages) {
    const text = readFileSync(join(ADMIN, page, "page.tsx"), "utf8");
    assert.match(text, /<AdminPage title=/, page);
    const parts = [...text.matchAll(/from "@\/(components\/[\w/]+)"/g)].map((m) => join("src", m[1] + ".tsx")).filter((file) => existsSync(file) && !file.endsWith(join("admin", "Page.tsx")));
    for (const [file, code] of [[page, text], ...parts.map((file) => [file, readFileSync(file, "utf8")])]) assert.doesNotMatch(code, /<main|<h1|min-h-screen/, file);
  }
});

test("on a phone the menu opens from a bar at the top, never at the bottom", () => {
  const shell = readFileSync(join("src", "components", "admin", "Shell.tsx"), "utf8");
  assert.match(shell, /<header [^>]*className="fixed inset-x-0 top-0 [^"]*lg:hidden"/);
  assert.doesNotMatch(shell, /inset-x-0 bottom-0|(?<!inset-y-0 )bottom-0/);
});

test("a number is shown when there is one, and says what it counts", () => {
  const place = (numbers, name) => all(numbers).find((p) => p.name === name);
  assert.deepEqual([1, 12, 0].map((waitlist) => { const p = place({ waitlist }, "Waitlist"); return [p.figure, p.says]; }), [[1, "person"], [12, "people"], [0, "people"]]);
  for (const nothing of [undefined, null]) assert.equal(place({ members: nothing }, "Members").figure, null);
  // Nobody to answer is nothing to show.
  assert.equal(place({ waiting: 0 }, "Inbox").figure, null);
  assert.equal(place({ waiting: 2 }, "Inbox").figure, 2);
  // The closed list is only in the menu while there are people to tell.
  for (const beta of [0, null, undefined]) assert.equal(place({ beta }, "Beta list"), undefined);
  assert.equal(place({ beta: 3 }, "Beta list").figure, 3);
});

test("a member waits for an answer when the last word is theirs, and not for ever", () => {
  const now = Date.parse("2026-12-25T12:00:00Z"), m = (thread_user_id, daysAgo, is_admin_reply = false) => ({ thread_user_id, is_admin_reply, created_at: new Date(now - daysAgo * 86_400_000).toISOString() });
  const who = (...messages) => [...waiting(messages, now)].sort();
  assert.deepEqual(who(), []);
  assert.deepEqual(who(m("sam", 1)), ["sam"]);
  assert.deepEqual(who(m("sam", 2), m("sam", 1, true)), []);
  // The order they come in makes no difference.
  for (const list of [[m("sam", 3), m("sam", 2, true), m("sam", 1)], [m("sam", 1), m("sam", 2, true), m("sam", 3)]]) assert.deepEqual(who(...list, m("ruth", 1, true), m("jordan", 4, null)), ["jordan", "sam"]);
  assert.deepEqual(who(m("sam", 31)), []);
});
