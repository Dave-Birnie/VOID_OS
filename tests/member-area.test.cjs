// Run: node --test tests/member-area.test.cjs
// The member pages, src/app/(member), held against the public site and the database they read from.
const assert = require("node:assert/strict");
const test = require("node:test");
const { existsSync, readdirSync, readFileSync } = require("node:fs");
const { join } = require("node:path");
const ts = require("typescript");

const read = (file) => readFileSync(file, "utf8");
const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : []));
// Loads one of our own files. What needs a running site (React, the connection to the database) is left out.
const without = { react: { cache: (f) => f }, "@/lib/supabase/server": {} };
const load = (file) => {
  const module = { exports: {} }, { outputText } = ts.transpileModule(read(file), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  new Function("require", "module", "exports", outputText)((from) => without[from] ?? (from.startsWith("@/") ? load(join("src", from.slice(2) + ".ts")) : require(from)), module, module.exports);
  return module.exports;
};
const { PACKAGES, PRODUCT_FEATURES } = load("src/lib/marketingCatalog.ts");
const { CAMPAIGN_TIERS } = load("src/lib/campaign.ts");
const { APP_CATALOG, LIFE_AREAS, STAGES, appName, getApp, packageFor, picks } = load("src/lib/appCatalog.ts");
const { BADGES } = load("src/lib/badges.ts");
const { DEV_PASS_AT, REFERRAL_TIERS, referralStanding } = load("src/lib/referralTiers.ts");
const { ANSWERS, ASKS, LOST, answer } = load("src/lib/memberGideon.ts");
const { friendsText, getFriends } = load("src/lib/userApps.ts");
const { youtubePlayer } = load("src/lib/youtube.ts");
const MEMBER = join("src", "app", "(member)");
const numberIn = (text) => Number(text.match(/\d+/)?.[0] ?? 1);

test("members see the apps of the public list, under the same names and in the same packages", () => {
  assert.deepEqual(APP_CATALOG.map((a) => a.name).sort(), PRODUCT_FEATURES.filter((f) => f.status !== "Core feature").map((f) => f.name).sort());
  assert.equal(APP_CATALOG.filter((a) => !a.bonus).length, 20);
  assert.deepEqual(STAGES.map((s) => s.tier), PACKAGES.map((p) => p.name));
  assert.deepEqual(STAGES.map((s, i) => APP_CATALOG.filter((a) => a.stage === i && !a.bonus).length), [5, 7, 8]);
  // The goals say the same as the campaign: "Goal: 7 more apps, March to May 2027".
  const when = (name) => CAMPAIGN_TIERS.find((t) => t.name === name).when;
  assert.equal(STAGES[0].goal, when("Builder"));
  assert.ok(when("Full").endsWith(STAGES[1].goal.replace("Goal: ", "")), when("Full"));
  assert.ok(when("Complete").includes(STAGES[2].goal.split(" ").at(-1)) && /July/.test(STAGES[2].goal), when("Complete"));
  const areas = LIFE_AREAS.map((a) => a.id);
  for (const app of APP_CATALOG) {
    assert.ok(app.areas.length && app.areas.every((a) => areas.includes(a)), app.name);
    assert.ok(existsSync(join("public", "demos", app.slug + ".webp")), app.slug);
  }
});

test("a pick that was saved before still means the same app", () => {
  const saved = {
    daily_ops: "Daily Ops", field_base: "Field Base", battle_board: "Battle Board", word_and_spirit: "Word & Spirit", command_brief: "Daily Brief", mess_hall: "Meal Planner",
    north_star: "Goal Architecture", sermon_library: "Sermon Library", the_campaign: "The Campaign", money_ops: "Money Tracker", idea_generator: "Idea Generator",
    brainstorm: "Brainstorm", focus: "Pomodoro Timer", the_bunker: "Therapy Vault", habit_forge: "Habit Forge",
  };
  for (const [id, name] of Object.entries(saved)) assert.equal(getApp(id)?.name, name, id);
  assert.equal(new Set(APP_CATALOG.map((a) => a.id)).size, APP_CATALOG.length);
  // These could be picked once and aren't on the list now. They keep a name people know.
  assert.deepEqual(picks(new Set(["quest_log", "daily_ops", "horizon"])), { apps: [getApp("daily_ops")], gone: [{ id: "quest_log", name: "Quest Log" }, { id: "horizon", name: "Horizon" }] });
});

test("the smallest package with every pick, and people's own names", () => {
  const pack = (...ids) => packageFor(ids.map(getApp));
  assert.equal(pack(), null);
  assert.equal(pack("daily_ops", "exercise_db"), "Builder CA$199");
  assert.equal(pack("daily_ops", "mess_hall"), "Full CA$299");
  assert.equal(pack("second_brain", "daily_ops"), "Complete CA$499");
  assert.equal(appName(getApp("daily_ops"), { daily_ops: "  My day " }), "My day");
  for (const none of [null, undefined, {}, { daily_ops: " " }]) assert.equal(appName(getApp("daily_ops"), none), "Daily Ops");
});

// The database gives the badges and the perks, in evaluate_badges(). The newest version counts.
const rules = readdirSync("supabase/migrations").sort().map((f) => read(join("supabase", "migrations", f))).filter((s) => /create or replace function public\.evaluate_badges/.test(s)).pop();

test("the badges and their numbers are the ones the database gives", () => {
  const given = Object.fromEntries([...rules.matchAll(/if ([^;]+?) then\s+insert into public\.user_badges\(user_id, badge_id\) values \(p_user, '(\w+)'\)/g)].map(([, when, id]) => [id, when]));
  assert.deepEqual(BADGES.map((b) => b.id).sort(), Object.keys(given).sort());
  for (const badge of BADGES) {
    const number = given[badge.id].match(/[<>]= (\d+)/)?.[1];
    if (number) for (const text of [badge.todo, badge.done]) assert.equal(numberIn(text), Number(number), `${badge.name}: ${text}`);
  }
});

test("the steps for inviting friends are the ones the database rewards", () => {
  const perk = (column) => Number(rules.match(new RegExp(column + "\\s*=\\s*" + column + "\\s+or \\(ref_count >= (\\d+)\\)"))[1]);
  const at = (name) => REFERRAL_TIERS.find((t) => t.name === name).count;
  assert.deepEqual([at("Ambassador"), at("Founding Backer"), DEV_PASS_AT], [perk("early_access"), perk("is_founding_backer"), perk("has_dev_pass")]);
  assert.equal(at("Recruiter"), 1);
  const step = (n) => { const { current, next } = referralStanding(n); return [current?.name ?? null, next?.name ?? null]; };
  assert.deepEqual([0, 1, 3, 9, 10, 40].map(step), [[null, "Recruiter"], ["Recruiter", "Ambassador"], ["Ambassador", "Founding Backer"], ["Founding Backer", "Backstage"], ["Backstage", null], ["Backstage", null]]);
});

test("friends are counted by the database, and never shown as more exact than they are", async () => {
  const asked = [], database = (answers) => ({
    rpc: async (name) => (asked.push(name), { data: answers[name] ?? null }),
    from: () => ({ select: () => ({ eq: async () => ({ count: answers.rows ?? null }) }) }),
  });
  const friends = async (person, answers, ...badges) => friendsText(await getFriends(database(answers), { id: "me", ...person }, Promise.resolve(new Map(badges.map((b) => [b, ""])))));
  assert.equal(await friends({ handle: "jordan", role: "user" }, { get_public_profile: { referral_count: 1 } }), "1 friend");
  assert.equal(await friends({ handle: null, role: "user" }, { rows: 0 }, "recruiter", "ambassador"), "3 friends or more"); // Counting rows gives a member 0.
  assert.equal(await friends({ handle: null, role: "user" }, { rows: 0 }), "0 friends");
  assert.equal(await friends({ handle: "jordan", role: "user" }, {}, "legend"), "10 friends or more"); // The database doesn't answer.
  assert.equal(await friends({ handle: null, role: "admin" }, { rows: 4 }), "4 friends");
  assert.deepEqual([...new Set(asked)], ["get_public_profile"]);
});

test("everything people can set does something", () => {
  // Every name in change({ … }), which is how Settings saves.
  const saved = new Set(), walk = (node) => {
    if (ts.isCallExpression(node) && node.expression.getText() === "change") node.arguments[0].properties.forEach((p) => saved.add(p.name.getText()));
    ts.forEachChild(node, walk);
  };
  walk(ts.createSourceFile("actions.ts", read(join(MEMBER, "dashboard", "settings", "actions.ts")), ts.ScriptTarget.ES2022, true));
  assert.deepEqual([...saved].sort(), ["app_settings", "avatar_url", "bio", "font_size", "full_name", "github_url", "handle", "location", "nickname", "show_on_leaderboard", "tagline", "theme", "website_url", "x_url", "youtube_url"]);
  // What reads them: the pages except Settings itself, and the functions in the database.
  const pages = files(MEMBER).filter((f) => !f.includes(join("dashboard", "settings"))).concat("src/lib/userApps.ts", "src/lib/auth.ts").map(read).join("\n");
  const functions = readdirSync("supabase/migrations").map((f) => read(join("supabase", "migrations", f))).join("\n");
  for (const name of saved) assert.ok(new RegExp(`\\b(?:p|own|look|data|profile)\\??!?\\.${name}\\b`).test(name === "show_on_leaderboard" ? functions : pages), `${name} is saved in Settings and nothing uses it`);
  const home = read(join(MEMBER, "dashboard", "page.tsx"));
  for (const use of ["today?.verses", "today?.quotes", "settings.board", "settings.app_names"]) assert.ok(home.includes(use), use);
  assert.match(read(join(MEMBER, "layout.tsx")), /TEXT_SIZE\[look\.font_size\]/);
});

test("Gideon has an answer to the usual questions", () => {
  const usual = {
    "/dashboard#unlock-path": ["How do I get a Dev Pass?", "why is the chat locked", "How do I invite friends?", "where is my link?", "What do I get for referring someone?"],
    "/dashboard/store": ["When do the apps come out?", "how do i remove an app?", "Can I rename an app?", "I already picked my apps", "Is it ready yet?", "What apps are there?"],
    "/apps": ["How do I install it?", "how do i open an app", "Where are my apps?"],
    "/kickstarter#waitlist": ["How do I join the waitlist?", "Am I on the wait list?", "When does the Kickstarter open?", "has the campaign started"],
    "/kickstarter": ["What does it cost?", "how much do I pay", "Which package is best?", "How do I back this?"],
    "/leaderboard": ["What's my rank?", "Hide me from the leaderboard"],
    "/dashboard#badges": ["How do I earn badges?"],
    "/dev-journey": ["Where are the videos?", "Show me the dev logs"],
    "/community-chat": ["Can I message Dave?", "I need support"],
    "/dashboard": ["Can I move things on Home?", "How do I hide a box?", "edit my layout"],
    "/dashboard/settings": ["Make the text bigger", "is there a light theme", "Open settings"],
    "/dashboard/settings#home": ["Can I turn off the Bible verse?"],
    "/dashboard/settings#profile": ["How do I change my picture?", "Change my username", "edit my profile"],
    "/privacy": ["How do I delete my account?", "What do you do with my data?"],
  };
  for (const [href, questions] of Object.entries(usual)) for (const q of questions) assert.equal(answer(q).href, href, `${q} -> ${answer(q).text}`);
  assert.match(answer("Are you an AI?").text, /written in advance/);
  for (const q of ["I forgot my password", "How do I change my pass word?", "reset password"]) assert.equal(answer(q).href, "/password", q);
  assert.match(answer("Can I change my email address?").text, /@/);
  assert.match(answer("What's new?").text, /bell/);
  assert.match(answer("log out").text, /bottom of the menu/);
  assert.match(answer("thanks!").text, /Happy to help/);
  assert.equal(answer("qwertz"), LOST);
  for (const q of ASKS) assert.notEqual(answer(q), LOST, q);
});

test("the drawings have a size, or they fill the page", () => {
  const css = read(join("src", "components", "member", "member.css"));
  for (const drawing of ["\\.bot", "\\.m-brand svg"]) assert.match(css, new RegExp(`^${drawing} \\{[^}]*\\bwidth: \\d+px; height: \\d+px;`, "m"), drawing);
});

test("every place Gideon and the badges send people to is there", () => {
  const code = files(join("src", "components")).concat(files(MEMBER)).map(read).join("\n");
  for (const href of new Set([...ANSWERS.map(([, a]) => a.href), ...BADGES.map((b) => b.href)].filter(Boolean))) {
    const [path, id] = href.split("#");
    assert.ok([join("src", "app", path, "page.tsx"), join(MEMBER, path, "page.tsx")].some(existsSync), href);
    if (id) assert.match(code, new RegExp(`\\bid="${id}"`), href);
  }
});

test("a YouTube link plays however it was copied, and nothing else does", () => {
  const plays = "https://www.youtube.com/embed/aB3_-xY9zQ0";
  for (const link of ["https://www.youtube.com/watch?v=aB3_-xY9zQ0", "https://youtube.com/watch?app=desktop&v=aB3_-xY9zQ0&t=42s", "https://m.youtube.com/watch?v=aB3_-xY9zQ0", " https://youtu.be/aB3_-xY9zQ0?si=made-up ",
    "https://www.youtube.com/shorts/aB3_-xY9zQ0", "https://www.youtube.com/live/aB3_-xY9zQ0?feature=share", "https://www.youtube.com/embed/aB3_-xY9zQ0", "https://www.youtube-nocookie.com/embed/aB3_-xY9zQ0"]) assert.equal(youtubePlayer(link), plays, link);
  for (const link of [null, undefined, "", "soon", "https://www.youtube.com/@void", "https://www.youtube.com/watch", "https://example.com/watch?v=aB3_-xY9zQ0", "https://youtube.com.example.com/watch?v=aB3_-xY9zQ0", "https://youtu.be/../x", "javascript:alert(1)"]) assert.equal(youtubePlayer(link), null, String(link));
});

test("a page that isn't there says so, and a link never waits behind a blank page", () => {
  // With a loading.tsx the answer starts before the page knows whether it exists: "not found" would arrive as "found".
  assert.deepEqual(files(join("src", "app")).filter((f) => /loading\.tsx$/.test(f)), []);
  assert.match(read(join(MEMBER, "u", "[handle]", "page.tsx")), /notFound\(\)/);
  assert.ok(existsSync(join(MEMBER, "u", "[handle]", "not-found.tsx")));
});

test("a member's own theme only colours the member pages", () => {
  const css = read(join("src", "app", "globals.css"));
  // Dark is how the whole site looks. The other two are for the pages with the member frame, .m. The public pages' light look is in look.css: tests/look.test.cjs.
  const themes = [...css.matchAll(/^[^\n{}]*data-theme="(\w+)"[^\n{}]*\{/gm)].filter((m) => m[1] !== "dark");
  assert.deepEqual([...new Set(themes.map((m) => m[1]))].sort(), ["light", "void"]);
  for (const [rule] of themes) assert.match(rule, /:has\(\.m\)/, rule);
  assert.match(read(join(MEMBER, "layout.tsx")), /<div className="m">/);
  assert.match(read(join("src", "components", "member", "MemberShell.tsx")), /<div className="m" /);
});
