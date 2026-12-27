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
const { ALL_APPS, CAMPAIGN_FAQ, CAMPAIGN_GOAL, CAMPAIGN_TIERS, EVERY_SOFTWARE_TIER, FAN_ANSWER, FIRST_LAUNCH, INSTALL_WAYS, NEXT_APPS, kickstarterUrl, money, tierPrice } = importTs("src/lib/campaign.ts");
const sources = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? sources(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []);
/** Everything the site says, without the articles and two components that no page uses. */
const SITE = sources("src").filter((f) => !f.includes(path.join("content", "articles")) && !/(ModeSelect|AiCreditWidget)\.tsx$/.test(f));
test("Directory has unique, internally connected feature pages", () => {
  const ids = PRODUCT_FEATURES.map(f => f.slug);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.length, 24);
  assert.equal(PILLARS.length, 5);
  for (const f of PRODUCT_FEATURES) {
    assert.match(f.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(PRODUCT_STATUS_ORDER.includes(f.status));
    for (const slug of f.connects) assert.ok(getProductFeature(slug), f.slug + " -> " + slug);
    if (f.image) for (const file of [f.image.dark, f.image.light]) assert.ok(fs.existsSync(path.join("public", file.slice(1))), file);
  }
  assert.deepEqual(ROADMAP_STAGES.map(s => s.features.length), [7, 8]);
  assert.equal(new Set(ROADMAP_STAGES.flatMap(s => s.features)).size, PRODUCT_FEATURES.filter(f => f.status === "Expected in 2027").length);
  for (const pillar of PILLARS) for (const slug of pillar.apps) assert.ok(getProductFeature(slug));
});
test("Only established proposal prices, no checkout fallback or hosted upsell", () => {
  assert.deepEqual(CAMPAIGN_TIERS.map(t => t.price), [5,29,99,199,399,599]);
  assert.equal(CAMPAIGN_GOAL, 1500);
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

const tier = (name) => CAMPAIGN_TIERS.find((t) => t.name === name);
const words = (t) => [t.tag, t.when, t.note, ...t.features].join(" ");
test("Prices are in Canadian dollars wherever the site shows one", () => {
  assert.equal(money(5), "CA$5");
  assert.equal(money(CAMPAIGN_GOAL), "CA$1,500");
  assert.equal(tierPrice("Early Bird"), "Early Bird CA$29");
  for (const file of SITE) {
    const text = fs.readFileSync(file, "utf8");
    // A price typed into a page instead of coming from campaign.ts is how two pages start to disagree.
    assert.doesNotMatch(text, /(?<!CA)\$(\d{2,}|5\b)/, file);
    if (!file.endsWith("campaign.ts")) assert.doesNotMatch(text, /CA\$(5|29|99|129|149|199|299|399|499|599|799)\b/, file);
  }
});
test("The Fan tier is updates, walkthroughs and previews, and no tier sells the portal", () => {
  assert.deepEqual([...tier("Fan").features], ["Backer-only Kickstarter updates", "Exclusive private app walkthrough videos", "Feature previews"]);
  assert.match(tier("Fan").note, /no software license, no hosted access and no Watch-the-Dev Portal/);
  assert.match(FAN_ANSWER, /^For CA\$5 .*backer-only Kickstarter updates, exclusive private app walkthrough videos and feature previews/);
  for (const t of CAMPAIGN_TIERS) assert.doesNotMatch(t.features.join(" "), /watch-the-dev|portal|dev pass|devlog|fan access|hosted/i, t.name);
  for (const name of ["Early Bird", "Builder"]) assert.match(words(tier(name)), /Fan benefits/, name);
  for (const file of SITE.filter((f) => !/(dev-journey|admin|DevlogPublisher|campaign\.ts)/.test(f))) assert.doesNotMatch(fs.readFileSync(file, "utf8"), /Watch-the-Dev|Builder Pass/i, file);
});
test("Early Bird is Builder's software for CA$70 less, and ten people can have it", () => {
  assert.match(words(tier("Early Bird")), /Only 10 spots/);
  assert.match(tier("Early Bird").note, /same first-release software as the CA\$99 Builder tier\. You save CA\$70\./);
  assert.match(words(tier("Builder")), /Same software bundle as Early Bird/);
  assert.equal(tier("Early Bird").when, tier("Builder").when);
});
test("Each card says in a few words what the tier holds", () => {
  assert.deepEqual(CAMPAIGN_TIERS.map((t) => [t.name, t.gets]), [["Fan", "Private videos and updates"], ["Early Bird", "The Builder package"], ["Builder", "The first 5 apps"], ["Full", "12 apps"], ["Complete", "All 20 apps"], ["Premium", "All apps, personal setup, priority support and early access"]]);
  // The numbers are the apps on the Apps page, without the dashboard, Brain Dump, Gideon and the bonus library.
  const core = ["dashboard", "brain-dump", "gideon", "exercise-db"], first = PRODUCT_FEATURES.filter((f) => f.status !== "Expected in 2027" && !core.includes(f.slug)).length;
  assert.deepEqual([first, first + ROADMAP_STAGES[0].features.length, first + ROADMAP_STAGES[0].features.length + ROADMAP_STAGES[1].features.length], [5, 12, 20]);
});
test("Every software tier has the same two ways to install, and Docker is only promised for when it's tested", () => {
  assert.equal(INSTALL_WAYS, "shared PHP hosting, or Docker once it's tested");
  assert.deepEqual([...EVERY_SOFTWARE_TIER], ["Two ways to install: " + INSTALL_WAYS, "The same license", "The same two years of updates", "No monthly VOID OS subscription"]);
  for (const t of CAMPAIGN_TIERS) assert.doesNotMatch(words(t) + t.gets, /docker/i, t.name + ": it isn't a tier or a perk of one");
  // Pages take the words from campaign.ts, so none of them can say more than that.
  for (const file of SITE.filter((f) => !f.endsWith("campaign.ts"))) assert.doesNotMatch(fs.readFileSync(file, "utf8").replace(/\|docker\|/g, ""), /docker/i, file);
  for (const file of ["src/app/kickstarter/page.tsx", "src/components/VisitorAiChatbot.tsx", "src/lib/memberGideon.ts"]) assert.match(fs.readFileSync(file, "utf8").replace(/import .*/g, ""), /INSTALL_WAYS/, file);
  assert.match(CAMPAIGN_FAQ.find((f) => /Docker/.test(f.question)).answer, /That's the plan, for every software tier.*still testing it.*secure address \(https\)/);
});
test("Dates are goals, start with the funding, and nothing is called finished", () => {
  assert.equal(FIRST_LAUNCH, "end of February 2027");
  assert.equal(ALL_APPS, "end of July 2027");
  assert.match(NEXT_APPS, /If the campaign is funded, version one is planned for the end of February 2027/);
  assert.match(tier("Builder").when, /^Goal: end of February 2027, if funded$/);
  const answers = CAMPAIGN_FAQ.map((f) => f.answer).join(" ");
  for (const said of [/two years of updates/, /AI is optional/, /no monthly VOID OS plan/, /still being tested/, /If the campaign is funded/]) assert.match(answers, said);
  const known = /(end of February|end of July|March to May|June and July|[Ee]xpected in) 2027/g;
  for (const file of SITE) assert.doesNotMatch(fs.readFileSync(file, "utf8").replace(known, ""), /\b2027\b(?!-)/, file);
});
test("Every public page leads to the Kickstarter waitlist, and nothing offers a beta", async () => {
  const read = (...file) => fs.readFileSync(path.join("src", ...file), "utf8");
  for (const file of ["app/page.tsx", "app/kickstarter/page.tsx", "app/apps/page.tsx", "app/apps/[slug]/page.tsx", "app/blog/page.tsx", "app/blog/[slug]/page.tsx"]) assert.match(read(file), /<Waitlist(Form|Note) ?\/>/, file);
  assert.match(read("components/Header.tsx"), /<WaitlistButton \/>/);
  // The old address and the short one lead to the page with the form at the top.
  const ways = (await require("../next.config.js").redirects()).filter((w) => w.source !== "/");
  assert.deepEqual(ways.map((w) => w.source), ["/waitlist", "/beta"]);
  for (const { destination } of ways) assert.equal(destination, "/kickstarter");
  assert.match(read("app/kickstarter/page.tsx"), /<Waitlist ?\/>/);
  assert.match(read("components/Waitlist.tsx"), /id="waitlist"/);
  // Gideon's round button floats over the page, so it has to make way for the form.
  assert.match(read("components/Waitlist.tsx"), /<form[^>]* data-waitlist/);
  assert.match(read("components/VisitorAiChatbot.tsx"), /form\[data-waitlist\] button/);
  for (const file of SITE.filter((f) => !/(admin|privacy)/.test(f))) assert.doesNotMatch(fs.readFileSync(file, "utf8"), /\bbeta\b/i, file);
  // Joining is free and promises nothing but an email.
  const said = CAMPAIGN_FAQ.find((f) => /waitlist do/.test(f.question)).answer;
  for (const part of [/an email when the Kickstarter opens/, /It's free/, /isn't a pledge/, /doesn't hold a spot, a reward or a discount/]) assert.match(said, part);
});
