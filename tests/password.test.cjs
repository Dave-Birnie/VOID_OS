// Run: node --test tests/password.test.cjs
// "Forgot your password?": the link in the email works in any browser, and its pass is kept nowhere longer than it has to be.
const assert = require("node:assert/strict");
const test = require("node:test");
const { readFileSync, readdirSync } = require("node:fs");
const { join } = require("node:path");
const { load } = require("./helpers/load.cjs");

const { inPlainWords, onFromHome, passIsOver, passwordPage, toPasswordPage } = load("src/lib/sign-in-words.ts");
const read = (file) => readFileSync(file, "utf8");
const form = read("src/app/password/PasswordForm.tsx"), way = read("src/lib/supabase/password.ts");
const AT = "https://www.voidos.io/password", LATE = "error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired&sb=";

test("the words say why a password won't do, and what to do next", () => {
  const weak = (reasons, message = "Password should be at least 10 characters.") => inPlainWords({ name: "AuthWeakPasswordError", code: "weak_password", status: 422, message, reasons });
  assert.equal(weak(["length"]), "That password is too easy to guess. Use at least 10 characters.");
  assert.equal(weak(["characters"], "Password should contain at least one character of each: abc, ABC, 0123."), "That password is too easy to guess. Mix small letters, capital letters, numbers and symbols.");
  assert.equal(weak(["pwned"], "Password is known to be weak and easy to guess, please choose a different one."), "That password is too easy to guess. It's on a list of leaked passwords, so choose another one.");
  assert.equal(weak(["length", "characters"]), "That password is too easy to guess. Use at least 10 characters. Mix small letters, capital letters, numbers and symbols.");
  assert.equal(weak([], "x"), "That password is too easy to guess. Choose another one.");
  assert.match(inPlainWords({ code: "same_password", status: 422, message: "New password should be different from the old password." }), /already your password/);
  assert.match(inPlainWords({ code: "over_request_rate_limit", status: 429, message: "Request rate limit reached" }), /wait a few minutes/);
});

test("a link that is over is told apart from everything else that can go wrong", () => {
  for (const e of [{ name: "AuthSessionMissingError", status: 400 }, { code: "session_not_found", status: 403 }, { code: "session_expired", status: 400 }, { code: "refresh_token_not_found", status: 400 }, { code: "bad_jwt", status: 403 }, { status: 401 }, { name: "AuthInvalidJwtError", status: 400 }])
    assert.ok(passIsOver({ message: "", ...e }), JSON.stringify(e));
  for (const e of [{ name: "AuthRetryableFetchError", status: 0 }, { name: "AuthRetryableFetchError", status: 500 }, { code: "weak_password", status: 422 }, { code: "same_password", status: 422 }, { code: "over_request_rate_limit", status: 429 }])
    assert.ok(!passIsOver({ message: "", ...e }), JSON.stringify(e));
});

test("the page reads what somebody brings along, and an address never goes to the server", () => {
  for (const [address, pass, late, email] of [
    [AT, null, false, ""], [AT + "#access_token=a.b.c&expires_in=3600&refresh_token=r&token_type=bearer&type=recovery", "a.b.c", false, ""], [AT + "#access_token=&type=recovery", "", false, ""],
    [AT + "#" + LATE, null, true, ""], [AT + "?" + LATE, null, true, ""], [AT + "#for=ruth%2Bone%40example.invalid", null, false, "ruth+one@example.invalid"],
  ]) assert.deepEqual(toPasswordPage(address), { pass, late, email }, address);
  assert.equal(passwordPage(" "), "/password");
  for (const typed of ["ruth+one@example.invalid", " alex@example.invalid ", "a&b=c#d?e@example.invalid"]) {
    const { pathname, search, href } = new URL(passwordPage(typed), AT);
    assert.deepEqual([pathname, search, toPasswordPage(href).email], ["/password", "", typed.trim()]);
  }
});

test("a link that ends on the home page goes on to the right place, and an ordinary one stays", () => {
  assert.equal(onFromHome("#access_token=a.b.c&type=recovery"), "/password#access_token=a.b.c&type=recovery");
  assert.equal(onFromHome("#" + LATE), "/password#" + LATE);
  assert.equal(onFromHome("#access_token=a.b.c&type=signup"), "/login#access_token=a.b.c&type=signup");
  for (const hash of ["", "#", "#waitlist", "#showcase", "#for=alex@example.invalid", "#type=recovery"]) assert.equal(onFromHome(hash), null, hash);
  assert.match(read("src/app/page.tsx"), /const on = onFromHome\(location\.hash\);[^\n]*\n\s*if \(on\) return location\.replace\(on\);/);
});

/** src/lib/supabase/password.ts with a stand-in for the sign-in service. `answers` maps "METHOD /path" to an answer. */
async function withService(answers, use) {
  const asked = [], real = globalThis.fetch, keys = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"], before = keys.map((k) => process.env[k]);
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://made-up.supabase.co"; process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "made-up-key";
  globalThis.window = Object.assign(globalThis.window ?? {}, { location: { origin: "https://www.voidos.io" } });
  globalThis.fetch = async (to, how = {}) => {
    const url = new URL(String(to)), what = `${how.method ?? "GET"} ${url.pathname.replace("/auth/v1", "")}`, answer = answers[what];
    asked.push({ what, query: url.searchParams, pass: new Headers(how.headers).get("authorization")?.replace("Bearer ", ""), body: how.body ? JSON.parse(how.body) : null });
    if (answer === "offline") throw new TypeError("Failed to fetch");
    const [status, body] = answer ?? [404, { code: 404, msg: "not in this test: " + what }];
    return new Response(status === 204 ? null : JSON.stringify(body), { status, headers: { "content-type": "application/json", "x-supabase-api-version": "2024-01-01" } });
  };
  const usual = { signedIn: [], claimed: 0 };
  const made = load("src/lib/supabase/password.ts", {
    "@/lib/claim-referral": { claimReferral: async () => { usual.claimed++; } },
    "./client": { createBrowserSupabase: () => ({ auth: { getSession: async () => ({ data: { session: null } }), signInWithPassword: async (who) => { usual.signedIn.push(who); return { error: answers.signIn ?? null }; } } }) },
  });
  try { await use({ ...made, asked, usual }); } finally {
    globalThis.fetch = real; delete globalThis.window;
    keys.forEach((k, i) => { if (before[i] === undefined) delete process.env[k]; else process.env[k] = before[i]; });
  }
}
const passFor = (seconds) => [{ alg: "HS256", typ: "JWT" }, { sub: "00000000-0000-4000-8000-000000000001", exp: Math.floor(Date.now() / 1000) + seconds }].map((o) => Buffer.from(JSON.stringify(o)).toString("base64url")).join(".") + ".bWFkZS11cA";
const RUTH = { id: "00000000-0000-4000-8000-000000000001", aud: "authenticated", email: "ruth@example.invalid" };

test("the email is asked for with a link that any browser can open", async () => {
  await withService({ "POST /recover": [200, {}] }, async ({ sendPasswordLink, asked }) => {
    assert.equal(await sendPasswordLink(RUTH.email), null);
    assert.equal(asked.length, 1);
    assert.equal(asked[0].query.get("redirect_to"), AT);
    assert.equal(asked[0].body.email, RUTH.email);
    assert.equal(asked[0].body.code_challenge, null, "with a code, only this browser could open the link");
  });
  await withService({ "POST /recover": [429, { code: "over_email_send_rate_limit", message: "For security purposes, you can only request this after 43 seconds." }] }, async ({ sendPasswordLink }) =>
    assert.match(inPlainWords(await sendPasswordLink(RUTH.email)), /wait a minute/));
});

test("the pass from the link says whose account it is, or that it's too late", async () => {
  const pass = passFor(3600);
  await withService({ "GET /user": [200, RUTH] }, async ({ openPass, asked }) => {
    assert.deepEqual(await openPass(pass), { email: RUTH.email });
    assert.deepEqual(asked.map((a) => [a.what, a.pass]), [["GET /user", pass]]);
  });
  await withService({ "GET /user": [403, { code: "session_not_found", message: "Session from session_id claim in JWT does not exist" }] }, async ({ openPass }) => assert.equal(await openPass(pass), "too late"));
  await withService({ "GET /user": "offline" }, async ({ openPass }) => assert.match(inPlainWords(await openPass(pass)), /internet connection/));
  // An hour later. The page has only kept the pass, not what renews it.
  await withService({ "POST /token": [400, { code: "refresh_token_not_found", message: "Invalid Refresh Token: Refresh Token Not Found" }] }, async ({ openPass, asked }) => {
    assert.equal(await openPass(passFor(-5)), "too late");
    assert.deepEqual(asked.map((a) => a.body), [{ refresh_token: "not-kept" }]);
  });
  await withService({}, async ({ openPass, asked }) => { for (const piece of ["nothing", "abc.def", "a.b.c", "YWJj.YWJj.YWJj"]) assert.equal(await openPass(piece), "too late", piece); // The last one makes the package throw.
    assert.equal(asked.length, 0); });
});

test("a new password is saved, signs this browser in, counts an invite, and ends the pass", async () => {
  const pass = passFor(3600), fine = { "GET /user": [200, RUTH], "PUT /user": [200, RUTH], "POST /logout": [204] };
  await withService(fine, async ({ openPass, saveNewPassword, asked, usual }) => {
    await openPass(pass);
    assert.deepEqual(await saveNewPassword(RUTH.email, "a made-up password"), { signedIn: true });
    const saved = asked.find((a) => a.what === "PUT /user"), ended = asked.find((a) => a.what === "POST /logout");
    assert.deepEqual([saved.pass, saved.body.password], [pass, "a made-up password"]);
    assert.deepEqual([ended.pass, ended.query.get("scope")], [pass, "local"], "only this pass: the new sign-in stays");
    assert.deepEqual([usual.signedIn, usual.claimed], [[{ email: RUTH.email, password: "a made-up password" }], 1]);
  });
  await withService({ ...fine, signIn: { status: 429, message: "" } }, async ({ openPass, saveNewPassword, usual }) => {
    await openPass(pass);
    assert.deepEqual(await saveNewPassword(RUTH.email, "a made-up password"), { signedIn: false }, "saved all the same");
    assert.equal(usual.claimed, 0);
  });
  await withService({ ...fine, "PUT /user": [422, { code: "same_password", message: "New password should be different from the old password." }] }, async ({ openPass, saveNewPassword, usual }) => {
    await openPass(pass);
    assert.match(inPlainWords(await saveNewPassword(RUTH.email, "the old one")), /already your password/);
    assert.deepEqual(usual.signedIn, []);
  });
  await withService(fine, async ({ saveNewPassword, asked }) => { assert.equal(await saveNewPassword(RUTH.email, "without a pass"), "too late"); assert.equal(asked.length, 0); });
});

test("only the site's usual client keeps a sign-in or looks for one in the address", () => {
  const files = readdirSync("src", { recursive: true }).map(String).filter((f) => /\.tsx?$/.test(f)).map((f) => join("src", f));
  const own = files.filter((f) => /^import \{[^}]*\bcreateClient\b[^}]*\} from "@supabase\/supabase-js";/m.test(read(f)));
  assert.deepEqual(own.map((f) => f.replace(/\\/g, "/")).sort(), ["src/lib/supabase/anonymous.ts", "src/lib/supabase/password.ts"]);
  for (const file of own) for (const off of ["persistSession: false", "autoRefreshToken: false", "detectSessionInUrl: false"]) assert.ok(read(file).includes(off), `${file}: left out, the package stores a sign-in from any address it sees (${off})`);
  // The key that renews the pass is never read, and nothing goes into the browser's storage.
  for (const text of [form, way, read("src/lib/sign-in-words.ts")]) assert.doesNotMatch(text, /get\("refresh_token"\)|(?:local|session)Storage|document\.cookie/);
});

test("the page doesn't tell who has an account, and search engines leave it out", () => {
  assert.match(form, /If there&apos;s an account for/);
  assert.doesNotMatch(form, /no account|don't have an account|doesn't exist|not found/i);
  assert.match(read("src/app/password/page.tsx"), /robots: \{ index: false \}/);
  assert.doesNotMatch(read("src/app/sitemap.ts"), /\/password/);
});

test("people find the page: from sign-in, from Settings, and from Gideon", () => {
  assert.match(read("src/app/login/page.tsx"), /<a href=\{passwordPage\(email\)\}[^>]*>Forgot your password\?<\/a>/);
  assert.match(read("src/app/(member)/dashboard/settings/SettingsClient.tsx"), /<a href=\{passwordPage\(initial\.email\)\}[^>]*>Change your password<\/a>/);
  const { answer } = load("src/lib/memberGideon.ts");
  assert.equal(answer("I forgot my password").href, "/password");
  // On the public pages his first question is about passwords: "sign in" and "account" come later, and would answer something else.
  assert.match(read("src/components/VisitorAiChatbot.tsx"), /const lower = userText\.toLowerCase\(\);\s*if \(\/pass \?word\/\.test\(lower\)\) \{\s*gideonReply = "[^"]*Forgot your password\?/);
});
