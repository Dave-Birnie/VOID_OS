// Run: node --test tests/after-sign-in.test.cjs
const assert = require("node:assert/strict");
const test = require("node:test");
const { mkdtempSync, readFileSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join, resolve } = require("node:path");
const { execFileSync } = require("node:child_process");

const tmp = mkdtempSync(join(tmpdir(), "voidos-sign-in-test-"));
execFileSync(process.execPath, [require.resolve("typescript/bin/tsc"), "--module", "commonjs", "--target", "ES2020", "--skipLibCheck", "--outDir", tmp, resolve("src/lib/after-sign-in.ts")]);
const { pageAfterSignIn } = require(join(tmp, "after-sign-in.js"));
test.after(() => rmSync(tmp, { recursive: true, force: true }));

test("people come back to the member page they asked for", () => {
  for (const page of ["/dashboard", "/dashboard/store", "/dashboard/settings", "/admin", "/admin/blog", "/admin/members/", "/community-chat", "/dev-journey"])
    assert.equal(pageAfterSignIn(page), page);
});

test("anything else goes to the dashboard: other sites, scripts, odd spellings", () => {
  const odd = [null, undefined, "", " ", "/", "dashboard", "https://example.com/dashboard", "//example.com/dashboard", "/\\example.com", "\\\\example.com", "/\t/example.com", "/dashboard/..//example.com",
    "/dashboard//example.com", "/.//example.com", "/dashboard\n", "/dashboard@example.com", "/dashboards", "/dashboard?x=javascript:1", "javascript:alert(1)", "JavaScript:alert(1)", "java\nscript:alert(1)",
    " javascript:alert(1)", "data:text/html,x", "/%2f/example.com", "/admin%2f..%2f", "/login", "/blog/x"];
  for (const asked of odd) assert.equal(pageAfterSignIn(asked), "/dashboard", JSON.stringify(asked));
});

test("the sign-in page uses it, and nothing else reads the link", () => {
  const page = readFileSync("src/app/login/page.tsx", "utf8");
  assert.match(page, /const next = pageAfterSignIn\(searchParams\.get\("next"\)\);/);
  assert.equal(page.match(/searchParams\.get/g).length, 1);
  assert.equal(page.match(/window\.location\.(?!origin)/g).length, 2); // Read once for the email's link, and cleaned up after it.
  assert.deepEqual([...new Set(page.match(/router\.push\([^)]*\)/g))], ["router.push(next)"]);
});
