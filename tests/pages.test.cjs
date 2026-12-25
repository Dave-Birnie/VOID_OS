const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync, readdirSync } = require("node:fs");
const { join } = require("node:path");

const app = join(__dirname, "..", "src", "app");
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
