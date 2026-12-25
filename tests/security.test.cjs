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
const { pathToRegexp } = require("next/dist/compiled/path-to-regexp");

const read = (file) => readFileSync(file, "utf8");
const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? files(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : []);
const parts = (rules) => Object.fromEntries(rules.split("; ").map((rule) => [rule.split(" ")[0], rule.split(" ").slice(1)]));
const APP = join("src", "app");
const pages = files(APP).filter((f) => /[\\/]page\.tsx$/.test(f)).map((file) => {
  const steps = dirname(file).slice(APP.length + 1).split(/[\\/]/).filter(Boolean);
  return { file, address: "/" + steps.map((s) => s.replace(/^\[.+\]$/, "x")).join("/"), strict: MADE_PER_VISIT.includes(steps[0]) };
});
const PER_VISIT = /^export const dynamic = "force-dynamic";$/m;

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
  const matcher = read(join("src", "middleware.ts")).match(/matcher: \[([^\]]+)\]/)[1];
  assert.deepEqual([...matcher.matchAll(/"([^"]+)"/g)].map((m) => m[1]), MADE_PER_VISIT.map((page) => `/${page}/:path*`), "the list in src/middleware.ts and MADE_PER_VISIT differ");
  assert.ok(pages.length > 20);
  for (const { address, strict } of pages) {
    assert.ok(pathToRegexp(all.source).test(address), address);
    assert.equal(pathToRegexp(plain.source).test(address), !strict, address);
  }
  for (const page of MADE_PER_VISIT) assert.ok(pages.some((p) => p.address.split("/")[1] === page), `there is no page at /${page}`);
});

test("pages with the strict rules are made for each visit, and the others are not", () => {
  for (const { file, strict } of pages) {
    const above = [file];
    for (let dir = dirname(file); dir !== APP && dir !== dirname(dir); dir = dirname(dir)) if (existsSync(join(dir, "layout.tsx"))) above.push(join(dir, "layout.tsx"));
    const perVisit = above.some((f) => PER_VISIT.test(read(f)) && !/^"use client"/m.test(read(f)));
    assert.equal(perVisit, strict, strict ? `${file}: built in advance, so its scripts can't carry the code and won't run` : `${file}: made for each visit, so give it the strict rules too (MADE_PER_VISIT and src/middleware.ts)`);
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
  for (const file of seen) assert.doesNotMatch(read(file), /(<Link\b[^>]*?href=\{?|router\.(push|replace)\()["'`]\/(login|dashboard|admin|community-chat|dev-journey|leaderboard|u)\b/, `${file}: use an ordinary link, or the page keeps the looser rules`);
});
