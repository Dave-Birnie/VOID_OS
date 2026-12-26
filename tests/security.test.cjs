// Run: node --test tests/security.test.cjs
// The browser rules the site sends with its pages (src/lib/security-headers.js), held against the pages they protect.
const assert = require("node:assert/strict");
const test = require("node:test");
const { createHash } = require("node:crypto");
const { existsSync, readdirSync, readFileSync } = require("node:fs");
const { dirname, join } = require("node:path");

process.env.NEXT_PUBLIC_SUPABASE_URL = "https://made-up.supabase.co/";
const { MADE_PER_VISIT, THEME_SCRIPT, browserRules, EVERYWHERE } = require("../src/lib/security-headers.js");
const config = require("../next.config.js");
const { getMiddlewareMatchers } = require("next/dist/build/analysis/get-page-static-info");
const { pathToRegexp } = require("next/dist/compiled/path-to-regexp");
const { NextRequest } = require("next/server");
const ts = require("typescript");

const read = (file) => readFileSync(file, "utf8");
const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? files(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : []);
const parts = (rules) => Object.fromEntries(rules.split("; ").map((rule) => [rule.split(" ")[0], rule.split(" ").slice(1)]));
const APP = join("src", "app");
const pages = files(APP).filter((f) => /[\\/]page\.tsx$/.test(f)).map((file) => {
  // A folder in brackets, like (member), is not part of the address.
  const name = dirname(file).slice(APP.length + 1).replace(/\\/g, "/").replace(/\([^)]+\)\/?/g, "").replace(/\[[^\]]+\]/g, "[^/]+");
  return { file, name, address: "/" + name.replace("[^/]+", "x"), strict: MADE_PER_VISIT.includes(name) };
});
const PER_VISIT = /^export const dynamic = "force-dynamic";$/m;
// src/proxy.ts itself, without a database behind it.
const load = (file) => {
  const module = { exports: {} }, { outputText } = ts.transpileModule(read(file), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  new Function("require", "module", "exports", outputText)((from) => from === "@/lib/security-headers" ? require("../src/lib/security-headers.js") : from.startsWith("@/") ? load(join("src", from.slice(2) + ".ts")) : require(from), module, module.exports);
  return module.exports;
};
const { proxy, config: covers } = load(join("src", "proxy.ts"));
const covered = (address) => getMiddlewareMatchers(covers.matcher, {}).some(({ regexp }) => new RegExp(regexp).test(address));
const visit = (address) => proxy(new NextRequest("https://example.com" + address, { headers: { "content-security-policy": "script-src 'nonce-mine'" } }));

test("the strict rules run our own files, the theme script and nothing else written into a page", () => {
  const rules = parts(browserRules(`'nonce-abc' ${THEME_SCRIPT}`));
  assert.deepEqual(rules["script-src"], ["'self'", "'nonce-abc'", THEME_SCRIPT]);
  assert.deepEqual(rules["default-src"], ["'self'"]);
  assert.deepEqual(rules["form-action"], ["'self'"]);
  assert.deepEqual(rules["connect-src"], ["'self'", "https://made-up.supabase.co"]);
  for (const name of ["script-src-attr", "object-src", "base-uri", "frame-ancestors"]) assert.deepEqual(rules[name], ["'none'"], name);
  const layout = read(join(APP, "layout.tsx")).match(/<script\s+dangerouslySetInnerHTML=\{\{\s*__html: `([^`$]+)`/);
  assert.equal(THEME_SCRIPT, `'sha256-${createHash("sha256").update(layout[1]).digest("base64")}'`, "the theme script changed: put its new fingerprint in src/lib/security-headers.js");
});

test("Next.js finds the code for the visit, and eval is only for development", () => {
  assert.match(browserRules("'nonce-abc'").split("; ").find((rule) => rule.startsWith("script-src")), /^script-src 'self' 'nonce-abc'$/);
  const before = process.env.NODE_ENV;
  try {
    process.env.NODE_ENV = "development";
    assert.ok(parts(browserRules(""))["script-src"].includes("'unsafe-eval'"));
  } finally {
    if (before === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = before;
  }
});

test("without a database address the rules are still whole", () => {
  const address = process.env.NEXT_PUBLIC_SUPABASE_URL;
  for (const missing of [undefined, "", "not an address"]) {
    if (missing === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL; else process.env.NEXT_PUBLIC_SUPABASE_URL = missing;
    assert.deepEqual(parts(browserRules("'nonce-abc'"))["connect-src"], ["'self'"]);
  }
  process.env.NEXT_PUBLIC_SUPABASE_URL = address;
});

test("every page gets one set of rules: strict when it is made for each visit, otherwise the plain one", async () => {
  const [all, plain, ...more] = await config.headers();
  assert.deepEqual(more, []);
  assert.equal(all.headers, EVERYWHERE);
  assert.deepEqual(plain.headers.map((h) => h.key), ["Content-Security-Policy"]);
  assert.equal(config.poweredByHeader, false);
  assert.ok(pages.length > 20);
  for (const { address, strict } of pages) {
    assert.ok(pathToRegexp(all.source).test(address), address);
    assert.equal(pathToRegexp(plain.source).test(address), !strict, address);
    assert.equal(covered(address), strict, `${address}: the matcher in src/proxy.ts, as Next.js reads it`);
  }
  assert.deepEqual(MADE_PER_VISIT.filter((name) => !pages.some((page) => page.name === name)), [], "there is no such page");
  // "Page not found" is built in advance, so it gets the plain rules wherever it shows up.
  for (const address of ["/nope", "/login/nope", "/loginn", "/password/nope", "/passwords", "/u", "/u/alex/nope", "/beta", "/admin/nope", "/dashboard/settings/nope"]) assert.ok(pathToRegexp(plain.source).test(address), address);
});

test("src/proxy.ts sends the same new code to Next.js and to the browser, on every visit", async () => {
  const codes = new Set();
  for (const address of ["/login", "/login", "/password", "/leaderboard", "/u/alex", "/u/ruth"]) {
    const answer = await visit(address), rules = answer.headers.get("content-security-policy");
    assert.equal(answer.headers.get("x-middleware-request-content-security-policy"), rules, address);
    codes.add(rules.match(/^default-src 'self'; script-src 'self' 'nonce-([\w+/=]{24,})' 'sha256-/)[1]);
  }
  assert.equal(codes.size, 6);
  for (const address of ["/Login", "/u", "/u/alex/nope"]) assert.equal((await visit(address)).headers.get("content-security-policy"), browserRules("'unsafe-inline'"), address);
});

test("the member and admin pages, and everything below them, ask people to sign in", async () => {
  for (const address of ["/admin", "/admin/blog", "/admin/nope/nope", "/dashboard", "/dashboard/store", "/dashboard/nope", "/community-chat", "/community-chat/nope", "/dev-journey", "/dev-journey/nope"]) {
    assert.ok(covered(address), address);
    assert.equal(new URL((await visit(address)).headers.get("location")).pathname, "/login", address);
  }
});

test("somebody who is signed in skips the sign-in page, but what that page sends gets through", async () => {
  // The invite code goes out from /login in the moment after signing in. It has to arrive, or no invite ever counts.
  const user = { id: "00000000-0000-4000-8000-000000000001", aud: "authenticated", email: "alex@example.invalid" }, hour = Math.floor(Date.now() / 1000) + 3600;
  const token = [{ alg: "HS256", typ: "JWT" }, { sub: user.id, exp: hour }].map((o) => Buffer.from(JSON.stringify(o)).toString("base64url")).join(".") + ".made-up";
  const cookie = "sb-made-up-auth-token=base64-" + Buffer.from(JSON.stringify({ access_token: token, refresh_token: "made-up", token_type: "bearer", expires_in: 3600, expires_at: hour, user })).toString("base64url");
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, real = globalThis.fetch;
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "made-up-key";
  globalThis.fetch = async (to) => (assert.equal(String(to), "https://made-up.supabase.co/auth/v1/user"), new Response(JSON.stringify(user), { headers: { "content-type": "application/json" } }));
  try {
    const { proxy } = load(join("src", "proxy.ts")), go = (address, method = "GET", signedIn = true) => proxy(new NextRequest("https://example.com" + address, { method, headers: signedIn ? { cookie } : {} }));
    assert.equal((await go("/login")).headers.get("location"), "https://example.com/dashboard");
    assert.equal((await go("/login", "POST")).headers.get("location"), null);
    assert.equal((await go("/password")).headers.get("location"), null, "Settings leads there to change a password");
    for (const method of ["GET", "POST"]) {
      assert.equal((await go("/dashboard", method)).headers.get("location"), null, method);
      assert.match((await go("/dashboard", method, false)).headers.get("location"), /\/login\?next=%2Fdashboard$/, method);
    }
  } finally {
    globalThis.fetch = real;
    if (key === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY; else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = key;
  }
});

test("pages with the strict rules are made for each visit, and the others are not", () => {
  for (const { file, strict } of pages) {
    const above = [file];
    for (let dir = dirname(file); dir !== APP && dir !== dirname(dir); dir = dirname(dir)) if (existsSync(join(dir, "layout.tsx"))) above.push(join(dir, "layout.tsx"));
    const perVisit = above.some((f) => PER_VISIT.test(read(f)) && !/^"use client"/m.test(read(f)));
    assert.equal(perVisit, strict, strict ? `${file}: built in advance, so its scripts can't carry the code and won't run` : `${file}: made for each visit, so give it the strict rules too (MADE_PER_VISIT and src/proxy.ts)`);
  }
});

test("no page brings scripts of its own", () => {
  for (const file of files("src")) {
    const text = read(file), scripts = [...text.matchAll(/<script\b[^>]*/g)].filter((m) => !/^<script\s+type="application\/ld\+json"/.test(m[0]));
    assert.equal(scripts.length, file === join(APP, "layout.tsx") ? 1 : 0, file);
    assert.doesNotMatch(text, /next\/script|["'`]javascript:|<[a-z]+ [^<>]*\son[a-z]+=\\?["']/, file);
  }
});

test("from the public pages, sign-in and the member pages are a fresh load", () => {
  const seen = new Set();
  const follow = (file) => {
    if (seen.has(file)) return;
    seen.add(file);
    for (const [, from] of read(file).matchAll(/from "((?:@|\.{1,2})\/[^"]+)"/g)) {
      const base = from.startsWith("@/") ? join("src", from.slice(2)) : join(dirname(file), from);
      const found = [base, base + ".tsx", base + ".ts", join(base, "index.tsx"), join(base, "index.ts")].find((f) => /\.tsx?$/.test(f) && existsSync(f));
      if (found) follow(found);
    }
  };
  for (const { file, strict } of pages) if (!strict) follow(file);
  assert.ok(seen.has(join("src", "components", "Header.tsx")));
  // Every address in the link counts, also the two in href={open ? "/dev-journey" : "/login"}.
  const strictPlace = /["'`]\/(login|password|dashboard|admin|community-chat|dev-journey|leaderboard|u)\b/;
  for (const file of seen) for (const [way] of read(file).matchAll(/<Link\b(?:[^>{]|\{[^}]*\})*>|router\.(?:push|replace)\([^)]*\)/g))
    assert.doesNotMatch(way, strictPlace, `${file}: use an ordinary link, or the page keeps the looser rules`);
});
