// The public pages come dark and light. Every colour made for one look has a twin for the other, the words can be read in both,
// and the pictures of the app exist twice.
const test = require("node:test");
const assert = require("node:assert/strict");
const { existsSync, readFileSync, readdirSync } = require("node:fs");
const { dirname, join, relative } = require("node:path");
const ts = require("typescript");

const root = join(__dirname, ".."), src = join(root, "src"), app = join(src, "app");
const read = (...file) => readFileSync(join(...file), "utf8");
const load = (file) => {
  const code = ts.transpileModule(read(root, file), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
  const made = { exports: {} };
  new Function("module", "exports", "require", code)(made, made.exports, require);
  return made.exports;
};
const pages = readdirSync(app, { recursive: true }).map(String).filter((f) => /(^|[\\/])page\.tsx$/.test(f));
const inside = (f) => /^(\(member\)|admin)[\\/]/.test(f), open = pages.filter((f) => !inside(f));

const look = read(app, "look.css"), LIGHT = ':root[data-theme="light"]:has(.site)';
const block = look.slice(look.indexOf(LIGHT + " {"), look.indexOf("\n}", look.indexOf(LIGHT + " {")));
const light = Object.fromEntries([...block.matchAll(/--([\w-]+): ([^;]+);/g)].map((m) => [m[1], m[2]]));
const colors = load("tailwind.config.ts").default.theme.extend.colors;

/** The files a public page is made of. */
const parts = (() => {
  const seen = new Set(), follow = (file) => {
    if (seen.has(file)) return; seen.add(file);
    for (const [, from] of readFileSync(file, "utf8").matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)) {
      const at = from.startsWith("@/") ? join(src, from.slice(2)) : from.startsWith(".") ? join(dirname(file), from) : null;
      const found = at && ["", ".ts", ".tsx", ".css", "/index.tsx"].map((end) => at + end).find((f) => existsSync(f) && /\.\w+$/.test(f));
      if (found) follow(found);
    }
  };
  for (const page of open) follow(join(app, page));
  return [...seen].filter((f) => /\.(tsx|css)$/.test(f)).concat(join(app, "globals.css"), join(app, "look.css"));
})();
const name = (file) => relative(root, file);

test("every public page can turn light, and no member or admin page can", () => {
  assert.ok(open.length >= 8 && pages.length > open.length + 10, "has this test stopped seeing the pages?");
  // The sign-in page and the password page share a frame of their own, which has the class and the switch.
  const framed = (page) => readdirSync(join(app, dirname(page))).some((f) => f.endsWith(".tsx") && /<SignInFrame\b/.test(read(app, dirname(page), f)));
  assert.deepEqual(open.filter(framed).sort(), [join("login", "page.tsx"), join("password", "page.tsx")]);
  assert.match(read(src, "components", "SignInFrame.tsx"), /<main id="main-content" className="site\b/);
  for (const page of open.filter((p) => !framed(p))) assert.match(read(app, page), /className="site\b/, `${page}: its outermost element needs the class "site"`);
  for (const page of pages.filter(inside)) assert.doesNotMatch(read(app, page), /className="[^"]*\bsite\b/, page);
  for (const page of open.filter((p) => !framed(p))) assert.match(read(app, page), /<(Marketing)?Header\b/, `${page} has no switch: it is in the header`);
  for (const file of ["Header.tsx", "SignInFrame.tsx"]) assert.match(read(src, "components", file), /<LookButton \/>/, file);
  // Nothing in the light look may reach a page without the class.
  for (const [rule] of look.matchAll(/^[^\n{}@]*data-theme="light"[^\n{}]*\{/gm)) assert.match(rule, /:has\(\.site\)|\.look-pick/, rule);
  assert.match(read(app, "layout.tsx"), /import "\.\/globals\.css";\s*import "\.\/look\.css";/);
});

test("a colour made for one look has a twin for the other", () => {
  const used = new Map(), note = (n, where) => used.set(n, where);
  for (const file of parts) {
    // var(--name, the dark colour), in style sheets and in class names.
    for (const [, n] of readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/var\(--([\w-]+),/g)) note(n, name(file));
  }
  const twins = JSON.stringify(colors).matchAll(/var\(--([\w-]+),/g);
  for (const [, n] of twins) note(n, "tailwind.config.ts");
  const own = ["c", "font-mono", "font-sans", "font-inter"]; // --c is the colour of one app or life area, set where it is drawn.
  for (const [n, where] of used) if (!own.includes(n)) assert.ok(light[n], `--${n} (${where}) has no light colour in look.css`);
  for (const n of Object.keys(light)) if (!["bg", "text", "accent"].includes(n)) assert.ok(used.has(n), `look.css has a colour that nothing uses: --${n}`);

  for (const file of parts.filter((f) => f.endsWith(".tsx"))) {
    const text = readFileSync(file, "utf8");
    // Tailwind's pale and deep shades are for one look only. The ones in the middle, 500 to 700, are fine in both.
    for (const [whole, family, shade] of text.matchAll(/\b(?:text|bg|border|from|via|to|ring|fill|stroke|divide|placeholder)-(zinc|slate|gray|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(\d+)\b/g))
      if (shade <= 400 || shade >= 800) assert.ok(colors[family]?.[shade], `${name(file)}: ${whole} looks wrong in the light look. Give it a twin in tailwind.config.ts and look.css.`);
    // The green dot on Gideon's button sits on the button's own colour.
    for (const [whole] of text.matchAll(/\b(?:text|bg|border|from|via|to)-\[#[^\]]+\]/g)) assert.equal(whole, "bg-[#34d399]", `${name(file)}: ${whole} is the same in both looks`);
    // Words on a coloured button are white in both looks: "snow". "white" turns dark.
    for (const [classes] of text.matchAll(/["'`][^"'`\n]*(?<![\w:-])(?:bg|from)-(?:void-(?:purple|blue|pink)|[a-z]+-[567]00)(?![\w/])[^"'`\n]*["'`]/g))
      if (!/bg-clip-text|text-transparent/.test(classes)) assert.doesNotMatch(classes, /(?<![\w:-])text-white\b/, `${name(file)}: ${classes}`);
  }
});

const rgb = (value) => (value.startsWith("#") ? (value.length === 4 ? [...value.slice(1)].map((c) => c + c) : value.slice(1).match(/../g)).map((c) => parseInt(c, 16)) : value.split(" ").map(Number));
const shine = (value) => rgb(value).map((c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4)).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => { const [x, y] = [shine(a), shine(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const over = (top, amount, under) => rgb(top).map((c, i) => c * amount + rgb(under)[i] * (1 - amount)).join(" ");

test("words can be read in the light look", () => {
  const at = (n) => { assert.ok(light[n], n + " is missing"); return light[n]; };
  const page = at("bg"), sheet = at("sheet");
  assert.equal(rgb(page).join(" "), at("void-black"));
  for (const n of ["strong", "body", "soft", "link", "mark", "warn", "white", "zinc-200", "zinc-300", "zinc-400", "zinc-500", "slate-100", "purple-300", "purple-400", "indigo-400", "cyan-300", "emerald-200", "emerald-300", "emerald-400", "amber-200", "amber-300", "amber-400", "red-300", "red-400", "void-purple", "void-cyan", "void-pink"])
    for (const [under, where] of [[page, "the page"], [sheet, "a card"]]) assert.ok(contrast(at(n), under) >= 4.5, `--${n} on ${where}: ${contrast(at(n), under).toFixed(2)}`);
  // On their own tinted boxes, which are never more than half see-through.
  for (const [words, box] of [["emerald-200", "emerald-950"], ["emerald-300", "emerald-950"], ["amber-200", "amber-950"], ["purple-300", "purple-950"], ["cyan-300", "cyan-950"], ["void-cyan", "cyan-950"]])
    assert.ok(contrast(at(words), over(at(box), 0.5, sheet)) >= 4.5, `--${words} on --${box}: ${contrast(at(words), over(at(box), 0.5, sheet)).toFixed(2)}`);
  for (const n of ["strong", "link"]) for (const box of ["tint", "picked", "hole"]) assert.ok(contrast(at(n), at(box)) >= 4.5, `--${n} on --${box}`);
  // White words on what a button can be made of, and big words that run from violet to cyan.
  for (const n of ["void-purple", "violet", "mark"]) assert.ok(contrast("#ffffff", at(n)) >= 4.5, `white on --${n}`);
  for (const n of ["violet", "cyan"]) assert.ok(contrast(at(n), page) >= 4, `big words in --${n}`);
  assert.equal(colors.snow, "#ffffff");
});

test("the look is the page's own, and the bar of a phone's browser has its colour", () => {
  const code = read(src, "components", "Look.tsx"), [, dark, bright] = code.match(/PAGE = \{ dark: "(#\w+)", light: "(#\w+)" \}/);
  assert.equal(bright, light.bg);
  assert.match(read(app, "globals.css"), new RegExp(`:root\\[data-theme="dark"\\] \\{\\s*--bg: ${dark};`));
  assert.match(read(app, "layout.tsx"), new RegExp(`themeColor: "${dark}"`));
  // The first drawing on the server is dark, so the switch may not claim anything else there.
  assert.match(code, /useSyncExternalStore<Look>\(listen, read, \(\) => "dark"\)/);
  assert.match(code, /prefers-reduced-motion/);
  assert.match(look, /@supports not selector\(:has\(\*\)\) \{ \.look-turn, \.look-pick \{ display: none; \} \}/);
  assert.match(look, /@media \(scripting: none\) \{ \.look-turn, \.look-pick \{ display: none; \} \}/);
});

/** The width and height of a WebP picture. */
const size = (file) => {
  const b = readFileSync(file), kind = b.toString("latin1", 12, 16);
  assert.equal(b.toString("latin1", 8, 12), "WEBP", file);
  if (kind === "VP8X") return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  if (kind === "VP8L") { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
};
test("every picture of the app is there dark and light, in the same size", () => {
  const { PRODUCT_FEATURES } = load("src/lib/marketingCatalog.ts"), folder = join(root, "public", "screens", "looks"), found = new Set();
  const pair = (dark, bright, width, height) => { for (const p of [dark, bright]) { const file = join(root, "public", p); assert.ok(existsSync(file), p); assert.deepEqual(size(file), [width, height], p); assert.ok(readFileSync(file).length < 160 * 1024, p + " is too heavy"); found.add(file); } };
  for (const f of PRODUCT_FEATURES) {
    pair(`demos/${f.slug}.webp`, `demos/light/${f.slug}.webp`, 800, 1200);
    if (f.image) pair(f.image.dark, f.image.light, f.image.width, f.image.height);
  }
  const day = [...read(src, "components", "home", "DayWalk.tsx").matchAll(/\bimg: "([\w-]+)"/g)].map((m) => m[1]);
  assert.equal(day.length, 4);
  for (const shot of day) pair(`screens/looks/${shot}-dark.webp`, `screens/looks/${shot}-light.webp`, 640, 1385);
  for (const file of readdirSync(folder)) assert.ok(found.has(join(folder, file)), `public/screens/looks/${file} isn't on any page`);
});
