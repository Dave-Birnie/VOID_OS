// Run: node --test tests/admin-numbers.test.cjs
// What the admin's numbers are made of, without a database: periods, where people come from, and the files to download.
const assert = require("node:assert/strict"), test = require("node:test");
const { CAME_FROM } = require("./helpers/came-from.cjs"), { load } = require("./helpers/load.cjs");

const { addDays, addMonths, clock, dayText, periodFor, rangeText, stepText, today } = load("src/lib/periods.ts");
const { byChannel, channelName, channelPattern, POSTS, UNKNOWN } = load("src/lib/channels.ts");
const { csv } = load("src/lib/save-file.ts");
const { sourceWord } = load("src/lib/visit-source.ts");

test("a day begins at midnight in Toronto, in summer and in winter", () => {
  for (const [at, says] of [["2026-12-26T04:59:00Z", "2026-12-25T23:59"], ["2026-12-26T05:00:00Z", "2026-12-26T00:00"], ["2026-07-01T03:59:00Z", "2026-06-30T23:59"], ["2026-07-01T04:00:00Z", "2026-07-01T00:00"]]) assert.equal(clock(new Date(at)), says);
  assert.equal(today(new Date("2027-01-01T03:00:00Z")), "2026-12-31");
  assert.deepEqual([addDays("2026-02-28", 1), addDays("2028-02-28", 1), addDays("2026-03-09", -2), addMonths("2026-12-25", 1), addMonths("2026-12-25", -11), addMonths("2026-03-31", -1)], ["2026-03-01", "2028-02-29", "2026-03-07", "2027-01-01", "2026-01-01", "2026-02-01"]);
});

test("every period ends today, and is compared with the one right before it", () => {
  const now = new Date("2026-12-26T03:00:00Z"), ask = (asked) => { const p = periodFor(asked, now); return [p.id, p.from, p.to, p.step, p.before]; };
  assert.deepEqual(ask({ period: "today" }), ["today", "2026-12-25", "2026-12-25", "hour", "2026-12-24"]);
  assert.deepEqual(ask({ period: "7d" }), ["7d", "2026-12-19", "2026-12-25", "day", "2026-12-12"]);
  assert.deepEqual(ask({}), ["30d", "2026-11-26", "2026-12-25", "day", "2026-10-27"]);
  assert.deepEqual(ask({ period: "90d" }), ["90d", "2026-09-27", "2026-12-25", "day", "2026-06-29"]);
  assert.deepEqual(ask({ period: "12m" }), ["12m", "2026-01-01", "2026-12-25", "month", "2025-01-01"]);
  assert.deepEqual(ask({ period: "all" }), ["all", null, "2026-12-25", "month", null]);
});

test("your own dates work in any order, and odd ones become the last 30 days", () => {
  const now = new Date("2026-12-26T03:00:00Z"), ask = (from, to) => { const p = periodFor({ from, to }, now); return [p.id, p.from, p.to, p.step, p.before]; };
  assert.deepEqual(ask("2026-12-01", "2026-12-10"), ["dates", "2026-12-01", "2026-12-10", "day", "2026-11-21"]);
  assert.deepEqual(ask("2026-12-10", "2026-12-01"), ask("2026-12-01", "2026-12-10"));
  assert.deepEqual(ask("2026-12-20", "2030-01-01"), ["dates", "2026-12-20", "2026-12-25", "day", "2026-12-14"]);
  for (const [from, step] of [["2026-12-25", "hour"], ["2026-12-24", "hour"], ["2026-12-23", "day"], ["2026-09-18", "day"], ["2026-09-17", "week"], ["2025-11-22", "week"], ["2025-11-21", "month"]]) assert.equal(ask(from, "2026-12-25")[3], step, from);
  for (const [from, to] of [["2026-02-30", "2026-03-05"], ["2027-01-01", "2027-02-01"], ["1999-01-01", "2026-01-01"], ["yesterday", "today"], [undefined, "2026-12-01"], [["2026-12-01"], "2026-12-02"], ["2026-12-01' or 1=1", "2026-12-02"]]) assert.equal(ask(from, to)[0], "30d", String(from));
});

test("days and steps read like words, the same on the server and in every browser", () => {
  assert.deepEqual([dayText("2026-12-25"), dayText("2026-12-25", true)], ["Dec 25", "Dec 25, 2026"]);
  assert.deepEqual([rangeText("2026-12-01", "2026-12-25"), rangeText("2025-12-01", "2026-01-05"), rangeText("2026-12-25", "2026-12-25")], ["Dec 1 – Dec 25, 2026", "Dec 1, 2025 – Jan 5, 2026", "Dec 25, 2026"]);
  assert.deepEqual(["hour", "day", "week", "month"].map((s) => stepText("2026-12-21T15:00", s)), ["Mon, Dec 21, 3 PM", "Mon, Dec 21", "Week of Dec 21", "Dec 2026"]);
  assert.deepEqual(["hour", "day", "week", "month"].map((s) => stepText("2026-12-21T15:00", s, true)), ["3 PM", "Dec 21", "Dec 21", "Dec"]);
  assert.doesNotMatch(stepText("2026-12-21T09:00", "hour"), /\u202f/);
});

test("one place has one name, whatever address it sends people from", () => {
  for (const [source, name] of Object.entries(CAME_FROM)) assert.equal(channelName(source), name, source);
  for (const nothing of [null, undefined, ""]) assert.equal(channelName(nothing), UNKNOWN);
  assert.equal(channelPattern(UNKNOWN), "");
  for (const [name, word] of POSTS) assert.equal(channelName(word), name, "the links for your posts");
  // The filter for a name never takes in the visitors of another one.
  for (const name of new Set(Object.values(CAME_FROM))) assert.deepEqual(Object.keys(CAME_FROM).filter((s) => new RegExp(channelPattern(name), "i").test(s)), Object.keys(CAME_FROM).filter((s) => CAME_FROM[s] === name), name);
  assert.deepEqual(byChannel([{ name: "m.youtube.com", visitors: 3 }, { name: "", visitors: 4 }, { name: "youtube", visitors: 2 }], [{ name: "youtube", joined: 2 }, { name: "example.com", joined: 1 }]),
    [{ name: "YouTube", visitors: 5, joined: 2 }, { name: UNKNOWN, visitors: 4, joined: 0 }, { name: "example.com", visitors: 0, joined: 1 }]);
});

test("a word in a link is short and plain, and only the name of the other website is kept", () => {
  for (const [typed, kept] of [["YouTube ", "youtube"], ["My First Video!", "my-first-video"], ["--a--", "a"], ["www.Example.com", "www.example.com"], ["<b>x</b>", "b-x-b"], ["é", ""], ["x".repeat(200), "x".repeat(60)]]) assert.equal(sourceWord(typed), kept);
  const from = (search, referrer = "", hostname = "www.voidos.io") => {
    Object.assign(globalThis, { location: { search, hostname }, document: { referrer } });
    try { const { visitSource } = load("src/lib/visit-source.ts"), first = visitSource(); globalThis.location.search = "?from=later"; assert.equal(visitSource(), first, "known for the whole visit"); return first; } finally { delete globalThis.location; delete globalThis.document; }
  };
  assert.equal(from("?from=YouTube", "https://www.google.com/"), "youtube");
  assert.equal(from("?utm_source=newsletter&utm_medium=x"), "newsletter");
  assert.equal(from("?ref=ALEX0000"), "invite");
  assert.equal(from("", "https://www.example.com/a/private/page?q=what+they+searched"), "www.example.com");
  assert.equal(from("", "android-app://com.google.android.youtube/"), "com.google.android.youtube");
  for (const own of ["https://www.voidos.io/blog", "https://voidos.io/", "", "not an address"]) assert.equal(from("", own), null, own);
});

test("a file opens well in a spreadsheet, and nothing in it runs", () => {
  assert.equal(csv([["email", "first_name"], ["a@example.invalid", "Zoë"], ["b@example.invalid", 'Sam "S", Jr.'], ["c@example.invalid", null]]), '\uFEFFemail,first_name\r\na@example.invalid,Zoë\r\nb@example.invalid,"Sam ""S"", Jr."\r\nc@example.invalid,\r\n');
  for (const typed of ["=1+1", "+1", "-1", "@now", "\tx", '=HYPERLINK("x")']) assert.match(csv([[typed]]), /^\uFEFF"?'/, typed);
  assert.equal(csv([[-5, 1200]]), "\uFEFF-5,1200\r\n");
});
