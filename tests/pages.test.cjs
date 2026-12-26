const test = require("node:test");
const assert = require("node:assert/strict");
const { existsSync, readFileSync, readdirSync } = require("node:fs");
const { dirname, join } = require("node:path");
const { MADE_PER_VISIT } = require("../src/lib/security-headers.js");

const src = join(__dirname, "..", "src"), app = join(src, "app");
const files = readdirSync(app, { recursive: true }).filter((f) => /(^|[\\/])(page|layout|route)\.tsx?$/.test(f));

// Next.js hands a page the parts of its address as a promise. Its type check lets a page through that reads them
// straight away, and the page then only shows "page not found".
test("every page waits for the parts of its address", () => {
  let seen = 0;
  for (const file of files) {
    for (const [line, name, type] of readFileSync(join(app, file), "utf8").matchAll(/\b(params|searchParams)\??: *([^;]+)/g)) {
      seen++;
      assert.match(type, /^Promise</, `${file}: ${name} has to be a promise, and be waited for: ${line}`);
    }
  }
  assert.ok(seen >= 6, `only ${seen} pages with parts in their address found: has this test stopped seeing them?`);
});

// The package is as big as a third of the scripts of such a page. src/lib/supabase/visitor.ts does without it.
test("a page that anyone can open doesn't make a browser load the Supabase package", () => {
  const heavy = /^import\s+(?!type\b)[^;]*?from\s+["']@supabase\//m, found = [];
  const follow = (file, inBrowser, way, seen) => {
    const text = readFileSync(file, "utf8"), browser = inBrowser || /^["']use client["']/.test(text);
    if (seen.has(file + browser)) return; seen.add(file + browser);
    if (browser && heavy.test(text)) return found.push([...way, file.slice(src.length + 1)].join(" > "));
    for (const [, what, from] of text.matchAll(/^import\s+(?!type\b)(?:([^"';]+?)\s+from\s+)?["']([^"']+)["']/gm)) {
      if (what && /^\{[^}]*\}$/.test(what) && what.slice(1, -1).split(",").every((n) => !n.trim() || /^type\s/.test(n.trim()))) continue;
      const base = from.startsWith("@/") ? join(src, from.slice(2)) : from.startsWith(".") ? join(dirname(file), from) : null;
      const next = base && [".tsx", ".ts", "/index.ts"].map((end) => base + end).find(existsSync);
      if (next) follow(next, browser, [...way, file.slice(src.length + 1)], seen);
    }
  };
  const strict = new RegExp(`^(?:${MADE_PER_VISIT.join("|")})$`);
  const open = files.filter((f) => /page\.tsx$/.test(f)).filter((f) => !strict.test(dirname(f).replace(/\\/g, "/").replace(/\([^)]+\)\/?/g, "").replace(/\[[^\]]+\]/g, "x")));
  assert.ok(open.includes("page.tsx") && open.length >= 7, open.join(", "));
  for (const file of ["client.ts", "password.ts", "anonymous.ts"]) assert.match(readFileSync(join(src, "lib", "supabase", file), "utf8"), heavy, file);
  for (const file of [...open, "layout.tsx"]) follow(join(app, file), false, [], new Set());
  assert.deepEqual(found, []);
});
