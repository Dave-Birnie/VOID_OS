// Run: node tests/blog-media.test.cjs
const assert = require("node:assert/strict");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join, resolve } = require("node:path");
const { execFileSync } = require("node:child_process");
const tmp = mkdtempSync(join(tmpdir(), "voidos-blog-test-"));
try {
  execFileSync(process.execPath, [require.resolve("typescript/bin/tsc"), "--module", "commonjs", "--target", "ES2020", "--skipLibCheck", "--outDir", tmp, ...["blog-media","blog-image-data", "markdown"].map(f=>resolve("src/lib", f+".ts"))]);
  const { readBlogMedia, writeBlogMedia, safeImageUrl } = require(join(tmp,"blog-media.js"));
  const { imageMime, validMediaId } = require(join(tmp,"blog-image-data.js"));
  const { renderMarkdown } = require(join(tmp,"markdown.js"));
  const text = "## Hello\n\nOriginal article";
  const url = "/blog/media/a48ddaa1-b065-42b0-a909-80444145171d";
  assert.deepEqual(readBlogMedia(writeBlogMedia(text,url,'A "quoted" <description>')), { coverUrl:url, coverAlt:'A "quoted" <description>', body:text });
  assert.deepEqual(readBlogMedia(text), {coverUrl:"",coverAlt:"",body:text});
  assert.equal(writeBlogMedia(text,"",""),text);
  for (const bad of ["javascript:alert(1)","//bad.example/a", "https://user:pass@a.test/file", "data:image/svg+xml;base64,a", "/\\evil", 'https://example.com/a"onerror="x']) assert.equal(safeImageUrl(bad),null);
  assert.equal(safeImageUrl("https://example.com/p.png"),"https://example.com/p.png");
  assert.ok(renderMarkdown("![Example]("+url+")").includes('<img src="'+url+'" alt="Example"'));
  assert.ok(!renderMarkdown('![X](javascript:alert(1))').includes('<img'));
  assert.ok(!renderMarkdown('<img src=x onerror=alert(1)>').includes('<img'));
  assert.ok(renderMarkdown('![<script> "x"]('+url+')').includes("&lt;script&gt; &quot;x&quot;"));
  assert.ok(renderMarkdown("[A link](https://example.com/?a=1&b=2)").includes("a=1&amp;b=2"));
  assert.ok(renderMarkdown("**Hello** and `code`").includes("<strong>Hello</strong>"));
  assert.equal(imageMime(Buffer.from([137,80,78,71,13,10,26,10,0,0,0,0])),"image/png");
  assert.equal(imageMime(Buffer.from("<svg>bad</svg>")),null);
  assert.equal(validMediaId("a48ddaa1-b065-42b0-a909-80444145171d"),true);
  assert.equal(validMediaId("../secret"),false);
  console.log("Blog image metadata, safe Markdown, and media validation checks passed.");
} finally { rmSync(tmp,{recursive:true,force:true}); }
