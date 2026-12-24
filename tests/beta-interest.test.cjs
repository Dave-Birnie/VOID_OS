const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

const read = (path) => fs.readFileSync(path, "utf8");

test("Retired beta links converge on existing Kickstarter notification form", () => {
  assert.match(read("src/app/beta/page.tsx"), /redirect\("\/kickstarter#waitlist"\)/);
  for (const path of ["src/components/Header.tsx","src/components/MarketingFooter.tsx","src/app/page.tsx","src/app/kickstarter/page.tsx","src/app/sitemap.ts"]) {
    assert.doesNotMatch(read(path), /href=["']\/beta|path:\s*["']\/beta|Beta testing|BetaInterestCallout|BetaInterestForm/);
  }
  assert.doesNotMatch(read("src/app/admin/page.tsx"), /href:\s*["']\/admin\/beta/);
  const waitlist = read("src/components/Waitlist.tsx");
  assert.match(waitlist, /Get notified when VOID OS launches on Kickstarter\./);
  assert.match(waitlist, /\.from\("void_waitlist"\)/);
  assert.match(waitlist, /rpc\("void_waitlist_count"\)/);
  assert.doesNotMatch(waitlist, /void_beta_interest|consentVersion|beta-interest/);
  assert.equal(fs.existsSync("src/components/BetaInterestForm.tsx"), false);
  assert.equal(fs.existsSync("src/components/BetaInterestCallout.tsx"), false);
});

test("Retired beta POST returns Gone without reading or writing contacts", async () => {
  const source = read("src/app/api/beta-interest/route.ts");
  assert.doesNotMatch(source, /supabase|request\.(json|text|formData)|createBetaInterestClient|register_void_beta_interest|\.insert\(|\.rpc\(/);
  const { outputText } = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2017, module: ts.ModuleKind.CommonJS } });
  const module = { exports: {} };
  new Function("module", "exports", "require", outputText)(module, module.exports, require);
  const response = await module.exports.POST();
  assert.equal(response.status, 410);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(await response.json(), { error: "This signup path has been retired. Get notified when VOID OS launches on Kickstarter.", url: "/kickstarter#waitlist" });
});

test("Historical beta archive remains private and separate", () => {
  assert.match(read("src/app/admin/beta/page.tsx"), /\.from\("void_beta_interest"\)/);
  assert.match(read("src/app/admin/beta/page.tsx"), /Archived beta interest/);
  assert.match(read("src/app/admin/layout.tsx"), /profile\?\.role !== "admin"/);
  assert.ok(fs.existsSync("supabase/migrations/20261224013827_void_beta_interest.sql"));
});
