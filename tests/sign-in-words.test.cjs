// Run: node --test tests/sign-in-words.test.cjs
// Making an account when the address has to be confirmed: what the sign-in page says, and the link that comes back from the email.
const assert = require("node:assert/strict");
const test = require("node:test");
const { readFileSync } = require("node:fs");
const { load } = require("./helpers/load.cjs");

const { fromEmail, inPlainWords, needsConfirming, withoutEmailParts } = load("src/lib/sign-in-words.ts");
const page = readFileSync("src/app/login/page.tsx", "utf8");

test("the words say what to do next, and nobody reads {} or Supabase's own terms", () => {
  assert.ok(needsConfirming({ code: "email_not_confirmed", message: "Email not confirmed" }));
  assert.ok(needsConfirming({ message: "Email not confirmed" }));
  assert.ok(!needsConfirming({ code: "invalid_credentials", message: "Invalid login credentials" }));
  const later = "We can't send emails right now. Please try again later.";
  assert.equal(inPlainWords({ code: "email_address_not_authorized", status: 400, message: 'Email address "x" cannot be used as it is not authorized' }), later);
  assert.equal(inPlainWords({ code: "over_email_send_rate_limit", status: 429, message: "email rate limit exceeded" }), later);
  assert.match(inPlainWords({ code: "over_email_send_rate_limit", status: 429, message: "For security purposes, you can only request this after 43 seconds." }), /wait a minute/);
  assert.match(inPlainWords({ name: "AuthRetryableFetchError", status: 500, message: "{}" }), /wrong on our side/);
  assert.match(inPlainWords({ name: "AuthRetryableFetchError", status: 0, message: "Failed to fetch" }), /internet connection/);
  assert.equal(inPlainWords({ code: "invalid_credentials", status: 400, message: "Invalid login credentials" }), "That email address or password isn't right.");
});

test("the link in the email is understood in every form, and cleaned out of the address", () => {
  const at = "https://www.voidos.io/login";
  const late = "error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired";
  for (const [address, said, clean] of [
    [at, null, at], [at + "?next=/admin", null, at + "?next=/admin"], [at + "?ref=ALEX0000", null, at + "?ref=ALEX0000"],
    [at + "?code=made-up", "confirmed", at], [at + "?next=/admin&code=made-up", "confirmed", at + "?next=/admin"], [at + "#access_token=made-up&refresh_token=made-up&type=signup", "confirmed", at],
    [at + "?" + late + "#" + late + "&sb=", "too late", at], [at + "#" + late, "too late", at], [at + "?code=made-up&" + late, "too late", at],
  ]) {
    assert.equal(fromEmail(address), said, address);
    assert.equal(decodeURIComponent(withoutEmailParts(address)), clean, address);
  }
});

test("both emails lead back to the sign-in page, also by way of the home page", async () => {
  assert.match(page, /const comeBack = \(\) => \(\{ emailRedirectTo: window\.location\.origin \+ "\/login" \}\);/);
  assert.match(page, /auth\.resend\(\{ type: "signup", email: unconfirmed\.email, options: comeBack\(\) \}\)/);
  assert.match(page, /options: \{ data: \{ full_name: name \|\| email\.split\("@"\)\[0\] \}, \.\.\.comeBack\(\) \}/);
  assert.doesNotMatch(page, /setError\(error\.message\)/);
  const ways = (await require("../next.config.js").redirects()).filter((w) => w.source === "/");
  assert.deepEqual(ways.map((w) => [w.has, w.destination, w.permanent]), [[[{ type: "query", key: "code" }], "/login", false], [[{ type: "query", key: "error_code" }], "/login", false]]);
});
