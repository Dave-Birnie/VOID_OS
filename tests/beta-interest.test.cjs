const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");
const { outputText } = ts.transpileModule(fs.readFileSync("src/lib/beta-interest.ts", "utf8"), { compilerOptions: { target: ts.ScriptTarget.ES2017, module: ts.ModuleKind.CommonJS } });
const mod = { exports: {} }; new Function("module", "exports", "require", outputText)(mod,mod.exports,require);
const { validateBetaInterest, BETA_CONTACT_CONSENT } = mod.exports;
const form = { email:" TEST@example.invalid ", name:" Test ", installEnvironment:"shared-hosting", consent:true, consentVersion:BETA_CONTACT_CONSENT, website:"" };
test("normalizes valid separate beta consent", () => assert.deepEqual(validateBetaInterest(form), { ok:true, value:{ email:"test@example.invalid", name:"Test", installEnvironment:"shared-hosting", consentVersion:BETA_CONTACT_CONSENT } }));
test("blocks missing consent, invalid payload, excessive input and honeypot", () => {
  for (const body of [null, [], {}, {...form,consent:false}, {...form,consentVersion:"launch-waitlist"}, {...form,email:"bad"}, {...form,email:"a".repeat(255)+"@example.invalid"}, {...form,email:"foo\u0007@example.invalid"}, {...form,name:"x".repeat(81)}, {...form,name:"bad\x01"}, {...form,installEnvironment:"unknown freeform"}, {...form,website:"spam"}]) assert.equal(validateBetaInterest(body).ok,false);
});
test("optional name/environment stay empty, no waitlist writes", () => {
  const result=validateBetaInterest({...form,name:"",installEnvironment:""});
  assert.equal(result.ok,true);
  assert.equal(result.value.name,null);
  assert.equal(result.value.installEnvironment,null);
  const route=fs.readFileSync("src/app/api/beta-interest/route.ts","utf8");
  assert.doesNotMatch(route,/void_waitlist|service.role/i);
  assert.match(route,/reply\(\{ ok: true \}, 200\)/);
});

