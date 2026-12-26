// Run: node --test tests/privacy.test.cjs
// The privacy page says what the site keeps about people. These tests hold the code to it.
// When one fails because the site keeps or sends something new: change src/app/privacy/page.tsx
// and its date first, and only then the list here.
const assert = require("node:assert/strict");
const test = require("node:test");
const { readdirSync, readFileSync } = require("node:fs");
const { join } = require("node:path");

const read = (file) => readFileSync(file, "utf8");
const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? files(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : []);
const PAGE = join("src", "app", "privacy", "page.tsx");
const CODE = files("src").filter((f) => f !== PAGE && !f.includes(join("content", "articles"))).map((file) => ({ file, text: read(file) }));
const page = read(PAGE).replace(/&apos;/g, "'").replace(/\s+/g, " ");
const found = (pattern) => [...new Set(CODE.flatMap(({ text }) => [...text.matchAll(pattern)].map((m) => m[1])))].sort();
const says = (...parts) => { for (const part of parts) assert.ok(page.includes(part), "The page no longer says: " + part); };

test("a visit saves only what the page names", () => {
  const track = read("src/app/api/track/route.ts");
  const saved = track.match(/from\("void_page_views"\)\.insert\(\{([\s\S]*?)\}\);/)[1];
  assert.deepEqual([...saved.matchAll(/^\s+(\w+)[:,]/gm)].map((m) => m[1]), ["path", "referrer", "visitor_hash", "user_id", "device", "country"]);
  assert.match(track, /update\(`\$\{ip\}\|\$\{ua\}\|\$\{day\}`\)/);
  // Where they came from is a word from the link, or the name of the website. Never the whole address.
  assert.match(track, /referrer = typeof body\.source === "string" \? sourceWord\(body\.source\) \|\| null : null;/);
  const source = read("src/lib/visit-source.ts");
  assert.deepEqual([...source.matchAll(/link\.(?:get|has)\("(\w+)"\)/g)].map((m) => m[1]), ["from", "utm_source", "ref"]);
  assert.match(source, /new URL\(document\.referrer\)\.hostname/);
  assert.equal(source.match(/document\.referrer/g).length, 2);
  assert.match(track, /update\(\{ last_active: [^,}]+\}\)/);
  says("the page, the time, your country, whether you're on a phone or a computer, and the website or link that brought you here",
    "we turn your IP address, your browser type and the date into a code", "the visit is also linked to your account", "when you were last active");
});

test("the waitlist saves only what the page names, and nothing adds to the closed beta list", () => {
  const waitlist = read("src/components/Waitlist.tsx");
  assert.match(waitlist, /const person = \{ email: email\.trim\(\)\.toLowerCase\(\), name: name\.trim\(\) \|\| null \};/);
  assert.match(waitlist, /askAsVisitor\("void_waitlist", row\)/);
  assert.deepEqual([...waitlist.matchAll(/await add\(([^;]*?)\)+;/g)].map((m) => m[1]), ["{ ...person, source: visitSource() }", "person"]);
  assert.match(waitlist, /askAsVisitor\("rpc\/void_waitlist_count", \{\}\)/);
  assert.equal(waitlist.match(/askAsVisitor\(/g).length, 2);
  assert.doesNotMatch(waitlist, /fetch\(|supabase\s*\./);
  const member = read("src/app/(member)/dashboard/widget-actions.ts");
  assert.match(member, /askAsVisitor\("void_waitlist", \{ email: user\.email\.toLowerCase\(\), name: null \}\)/);
  assert.match(member, /app_settings: \{ \.\.\.\(data\.app_settings as object \| null\), waitlist: true \}/);
  assert.deepEqual(CODE.filter(({ text }) => /askAsVisitor\("void_waitlist"/.test(text)).length, 2);
  says("Your email address, your first name if you add it, when you joined, and the website or link that brought you here.", "which posts bring people to the list", "we use your account's email address, and your account remembers that you joined");
  const beta = CODE.filter(({ text }) => /void_beta/.test(text));
  assert.deepEqual(beta.map(({ file }) => file.replace(/\\/g, "/")).sort(), ["src/app/admin/beta/page.tsx", "src/lib/admin-menu.ts"]);
  for (const { file, text } of beta) assert.doesNotMatch(text, /register_void_beta|\.(insert|update|upsert)\(/, file);
  says("nobody can sign up for this list any more", "where you wanted to test VOID OS, and when you agreed to hear from us", "and then we delete the list");
});

test("Settings saves only your profile and your settings, never an AI key", () => {
  const actions = read("src/app/(member)/dashboard/settings/actions.ts");
  assert.deepEqual([...actions.matchAll(/^export async function (\w+)/gm)].map((m) => m[1]).sort(), ["saveAccount", "saveAppearance", "saveAvatar", "saveProfile", "saveTodayPrefs"]);
  for (const { file, text } of CODE) assert.doesNotMatch(text, /api_key|\bai\.key\b|saveAiProvider/, file);
  says("what you add or choose yourself, like your profile, your settings and the apps you pick");
});

test("the browser remembers only what the page names", () => {
  const named = {
    void_os_chat_transcripts: "your chat with Gideon", void_os_splash_seen: "that you've seen the opening animation",
    void_os_theme: "your colour theme", void_os_toasted: "which notifications you've seen", void_ref: "an invite code until you sign up",
  };
  assert.deepEqual(found(/(?:local|session)Storage\.\w+Item\(\s*['"]([^'"]+)['"]/g), Object.keys(named));
  assert.equal(CODE.reduce((n, { text }) => n + (text.match(/(?:local|session)Storage\.\w+Item\(/g) ?? []).length, 0),
    CODE.reduce((n, { text }) => n + (text.match(/(?:local|session)Storage\.\w+Item\(\s*['"]/g) ?? []).length, 0), "a name that is not written out");
  says(...Object.values(named));
});

test("only the sign-in sets cookies, and nothing else loads from other companies", () => {
  const cookies = CODE.filter(({ text }) => /document\.cookie\s*=|cookieStore\.set|cookies\(\)\.set|response\.cookies\.set|indexedDB/.test(text)).map(({ file }) => file.replace(/\\/g, "/")).sort();
  assert.deepEqual(cookies, ["src/lib/supabase/server.ts", "src/proxy.ts"]);
  const frames = CODE.filter(({ text }) => /<iframe|next\/script|<script[^>]*\ssrc=/.test(text)).map(({ file }) => file.replace(/\\/g, "/"));
  assert.deepEqual(frames, ["src/app/(member)/dev-journey/page.tsx"]);
  assert.deepEqual(found(/https?:\/\/([a-z0-9.-]+)/g), ["placeholder.supabase.co", "schema.org", "www.voidos.io", "www.youtube.com", "youtu.be"]);
  says("Cookies keep you signed in.", "While you choose a new password, the open page also holds the pass from our email", "we set no tracking cookies", "YouTube sees your visit and may set its own cookies");
});

test("the chat guide sends nothing, for visitors and for members", () => {
  for (const file of ["src/components/VisitorAiChatbot.tsx", "src/components/DashboardGideon.tsx", "src/lib/memberGideon.ts"])
    assert.doesNotMatch(read(file), /fetch\(|sendBeacon|supabase\s*\.|XMLHttpRequest|WebSocket|["']use server["']/, file);
  says("It isn't sent to us or to an AI.");
});

test("a public page shows only what the page names", () => {
  const shown = [...new Set([...read("src/app/(member)/u/[handle]/page.tsx").matchAll(/\bp\.(\w+)/g)].map((m) => m[1]))].sort();
  assert.deepEqual(shown, ["apps_active", "avatar_url", "badges", "bio", "created_at", "full_name", "github_url", "handle", "is_admin", "is_founding_backer", "location", "referral_count", "tagline", "website_url", "x_url", "youtube_url"]);
  says("It shows your name, picture, bio, location and links, the month you joined, your badges, how many apps you picked and how many people you invited.");
});

test("the page gives an address to write to", () => {
  assert.match(read("src/lib/site.ts"), /privacyEmail: "[^"@\s]+@[^"@\s]+\.[^"@\s.]+"/);
  says('href={"mailto:" + siteConfig.privacyEmail}');
});

test("only you and Dave can read the chat", () => {
  const chat = read("src/app/(member)/community-chat/page.tsx");
  assert.match(chat, /from\("community_messages"\)\.select\([^)]*\)\.eq\("thread_user_id", user!?\.id\)/);
  says("Only you and Dave can read what you write to Dave in the chat.");
});

test("the page can be found: footer, site map, every form, and the member pages", () => {
  for (const file of ["src/components/MarketingFooter.tsx", "src/components/Waitlist.tsx", "src/app/login/page.tsx",
    "src/app/(member)/dashboard/settings/SettingsClient.tsx", "src/components/member/Foot.tsx"])
    assert.match(read(file), /href="\/privacy"/, file);
  for (const file of ["src/app/(member)/layout.tsx", "src/components/member/MemberShell.tsx"]) assert.match(read(file), /<Foot \/>/, file);
  assert.match(read("src/app/sitemap.ts"), /path: "\/privacy"/);
  for (const file of ["src/app/blog/page.tsx", "src/app/blog/[slug]/page.tsx"]) assert.match(read(file), /<MarketingFooter \/>/, file);
});
