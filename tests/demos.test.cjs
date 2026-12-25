// The recordings on the Apps pages: every app has one in dark and one in light, they are short, silent and small, and their words fit them.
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
const { DEMOS, RECORDED } = importTs("src/lib/demos.ts");
const { PACKAGES, PRODUCT_FEATURES } = importTs("src/lib/marketingCatalog.ts");
const film = (slug) => path.join("public/demos", slug + ".mp4");
/** A demo's two recordings: [the clip's name, its length, when each step starts]. */
const LOOKS = { dark: ([slug, d]) => [slug, d.seconds, d.steps.map((s) => s[0])], light: ([slug, d]) => ["light/" + slug, d.light.seconds, d.light.at] };

/** The boxes directly inside a piece of an MP4 file: [name, where its content starts, where it ends]. */
function boxes(b, from = 0, to = b.length) {
  const all = [];
  for (let at = from; at + 8 <= to;) {
    let size = b.readUInt32BE(at), head = 8;
    if (size === 1) { size = Number(b.readBigUInt64BE(at + 8)); head = 16; }
    if (size === 0) size = to - at;
    assert.ok(size >= head && at + size <= to, "a broken MP4 box");
    all.push([b.toString("latin1", at + 4, at + 8), at + head, at + size]);
    at += size;
  }
  return all;
}
function read(file) {
  const b = fs.readFileSync(file), top = boxes(b), names = top.map((x) => x[0]);
  const moov = top.find((x) => x[0] === "moov"), inside = boxes(b, moov[1], moov[2]);
  const mvhd = inside.find((x) => x[0] === "mvhd")[1], long = b[mvhd] === 1;
  const seconds = long ? Number(b.readBigUInt64BE(mvhd + 24)) / b.readUInt32BE(mvhd + 20) : b.readUInt32BE(mvhd + 16) / b.readUInt32BE(mvhd + 12);
  const kinds = inside.filter((x) => x[0] === "trak").map((t) => {
    const mdia = boxes(b, t[1], t[2]).find((x) => x[0] === "mdia"), hdlr = boxes(b, mdia[1], mdia[2]).find((x) => x[0] === "hdlr")[1];
    return b.toString("latin1", hdlr + 8, hdlr + 12);
  });
  return { size: b.length, seconds, kinds, streams: names.indexOf("moov") < names.indexOf("mdat") };
}

test("Every app on the site has a recording, a still picture and nothing extra", () => {
  const slugs = PRODUCT_FEATURES.map((f) => f.slug).sort();
  assert.deepEqual(Object.keys(DEMOS).sort(), slugs);
  const files = slugs.flatMap((s) => [s + ".mp4", s + ".webp"]);
  assert.deepEqual(fs.readdirSync("public/demos").sort(), [...files, "light"].sort());
  assert.deepEqual(fs.readdirSync("public/demos/light").sort(), files.sort());
  assert.match(RECORDED, /^20\d\d-\d\d-\d\d$/);
});
test("Each recording is 10 to 21 seconds, silent, small, and starts before it has loaded", () => {
  for (const look of Object.values(LOOKS)) {
    let all = 0;
    for (const [clip, seconds] of Object.entries(DEMOS).map(look)) {
      const f = read(film(clip));
      assert.ok(Math.abs(f.seconds - seconds) < 0.2, `${clip}: ${f.seconds} s, but demos.ts says ${seconds}`);
      assert.ok(f.seconds >= 10 && f.seconds < 21, `${clip} is ${f.seconds} s`);
      assert.deepEqual(f.kinds, ["vide"], clip + " has more than a picture");
      assert.ok(f.streams, clip + " has to load whole before it can start");
      assert.ok(f.size < 900 * 1024, `${clip} is ${f.size >> 10} KB`);
      assert.ok(fs.statSync(film(clip).replace(".mp4", ".webp")).size < 90 * 1024, clip + ": the still is too heavy");
      all += f.size;
    }
    assert.ok(all < 13 * 1024 * 1024, `together ${all >> 20} MB`);
  }
});
test("Each recording shows a problem, what you do in VOID OS and what you get", () => {
  for (const [slug, { steps }] of Object.entries(DEMOS)) {
    const kinds = steps.map((s) => s[1]);
    assert.equal(kinds[0], "problem", slug);
    assert.equal(kinds.at(-1), "get", slug);
    assert.ok(kinds.length >= 3 && kinds.length <= 4 && kinds.slice(1, -1).every((k) => k === "do"), slug);
    for (const s of steps) assert.ok(s[2].length > 15 && s[2].length < 110, `${slug}: "${s[2]}"`);
    // The light recording has the same steps, at its own times.
    for (const look of Object.values(LOOKS)) {
      const [clip, seconds, at] = look([slug, DEMOS[slug]]);
      assert.equal(at.length, steps.length, clip);
      assert.equal(at[0], 0, clip);
      at.forEach((s, n) => assert.ok(n === 0 || s > at[n - 1], clip + ": the steps are out of order"));
      assert.ok(seconds - at.at(-1) > 1.5, clip + ": the result is on screen too briefly");
    }
  }
});
test("The apps are grouped by package, and a staged AI answer says so", () => {
  assert.deepEqual(PACKAGES.map((p) => [p.name, p.features.length]), [["Builder", 9], ["Full", 7], ["Complete", 8]]);
  assert.equal(new Set(PACKAGES.flatMap((p) => p.features)).size, PRODUCT_FEATURES.length);
  assert.ok(PACKAGES[0].features.every((f) => f.status !== "Expected in 2027") && PACKAGES.slice(1).every((p) => p.features.every((f) => f.status === "Expected in 2027")));
  assert.deepEqual(Object.keys(DEMOS).filter((s) => DEMOS[s].staged), ["brain-dump"]);
  assert.match(DEMOS["brain-dump"].staged, /staged/);
  assert.match(DEMOS["brain-dump"].staged, /your own AI key/);
  const player = fs.readFileSync("src/components/Showcase.tsx", "utf8");
  assert.match(player, /Real recording of a test build, with sample data/);
  assert.match(player, />In testing</);
  assert.match(player, /prefers-reduced-motion/);
  assert.match(player, /muted playsInline preload="none"/);
});
test("Apps that aren't on the site yet aren't in its words either", () => {
  const words = JSON.stringify([DEMOS, PRODUCT_FEATURES]);
  assert.doesNotMatch(words, /Debrief|Horizon/);
  for (const f of PRODUCT_FEATURES) assert.doesNotMatch(f.description, /\bplanned\b/i, f.slug);
});
