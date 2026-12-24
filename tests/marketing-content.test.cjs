const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

function importTs(file) {
  const code = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017 },
  }).outputText;
  const result = { exports: {} };
  new Function("module", "exports", "require", code)(result, result.exports, require);
  return result.exports;
}
const { PRODUCT_FEATURES, PRODUCT_STATUS_ORDER, ROADMAP_STAGES, PILLARS, getProductFeature } = importTs("src/lib/marketingCatalog.ts");
const { CAMPAIGN_TIERS, CAMPAIGN_FAQ, kickstarterUrl } = importTs("src/lib/campaign.ts");
test("Directory has unique, internally connected feature pages", () => {
  const ids = PRODUCT_FEATURES.map(f => f.slug);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.length, 24);
  assert.equal(PILLARS.length, 5);
  for (const f of PRODUCT_FEATURES) {
    assert.match(f.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(PRODUCT_STATUS_ORDER.includes(f.status));
    for (const slug of f.connects) assert.ok(getProductFeature(slug), f.slug + " -> " + slug);
    if (f.image) {
      if (f.image.src.startsWith("/blog/media/")) {
        assert.match(f.image.src, /^\/blog\/media\/[0-9a-f-]{36}$/);
        assert.ok(f.image.width > 0 && f.image.height > 0);
      } else assert.ok(fs.existsSync(path.join("public", f.image.src.slice(1))), f.image.src);
    }
  }
  assert.deepEqual(ROADMAP_STAGES.map(s => s.features.length), [7, 8]);
  assert.equal(new Set(ROADMAP_STAGES.flatMap(s => s.features)).size, PRODUCT_FEATURES.filter(f => f.status === "Expected in 2027").length);
  for (const pillar of PILLARS) for (const slug of pillar.apps) assert.ok(getProductFeature(slug));
});
test("Only established proposal prices, no checkout fallback or hosted upsell", () => {
  assert.deepEqual(CAMPAIGN_TIERS.map(t => t.price), [25,149,199,299,499,799]);
  const previous = process.env.NEXT_PUBLIC_KICKSTARTER_URL;
  try {
    for (const url of ["", "#", "http://kickstarter.com", "https://kickstarter.com.example.invalid"]) {
      process.env.NEXT_PUBLIC_KICKSTARTER_URL = url;
      assert.equal(kickstarterUrl(), null);
    }
    process.env.NEXT_PUBLIC_KICKSTARTER_URL = "https://www.kickstarter.com/projects/example/void";
    assert.equal(kickstarterUrl(), "https://www.kickstarter.com/projects/example/void");
  } finally {
    if (previous === undefined) delete process.env.NEXT_PUBLIC_KICKSTARTER_URL;
    else process.env.NEXT_PUBLIC_KICKSTARTER_URL = previous;
  }
  assert.ok(CAMPAIGN_FAQ.some(({answer}) => answer.includes("two years of updates")));
  const text = ["src/app/page.tsx","src/lib/site.ts","src/app/layout.tsx","src/components/VisitorAiChatbot.tsx","src/components/Waitlist.tsx"].map(p => fs.readFileSync(p,"utf8")).join("\n");
  assert.doesNotMatch(text, /VOID Online|AI Upgrade|\$10\/mo/);
});

test("first-version target is conditional on funding and later staged releases depend on testing", () => {
  const { NEXT_APPS, FIRST_LAUNCH } = importTs("src/lib/campaign.ts");
  assert.equal(FIRST_LAUNCH, "end of February 2027");
  assert.match(NEXT_APPS, /If Kickstarter is successfully funded/);
  assert.match(NEXT_APPS, /only as they pass testing/);
  assert.match(NEXT_APPS, /not guarantees/);
  assert.match(NEXT_APPS, /aim for one or two apps per month/);
  assert.ok(CAMPAIGN_FAQ.some(({answer}) => /one or two apps per month/.test(answer) && /cadence is not guaranteed/.test(answer)));
  for (const name of ["Early Bird","Builder"]) assert.match(CAMPAIGN_TIERS.find(t => t.name === name).when,/if funded and tested/);
  for (const name of ["Full","Complete","Premium"]) assert.match(CAMPAIGN_TIERS.find(t => t.name === name).when,/testing/);
  for (const file of ["src/app/page.tsx","src/app/kickstarter/page.tsx","src/app/apps/page.tsx","src/app/apps/[slug]/page.tsx","src/components/home/Roadmap.tsx","src/lib/campaign.ts","src/lib/marketingCatalog.ts"]) {
    assert.doesNotMatch(fs.readFileSync(file, "utf8"), /roughly monthly|New apps follow monthly/);
  }
});
