// What the sign-in and password pages say when something needs doing. Supabase's own words don't tell people what to do next.
export interface SignInError { code?: string; status?: number; name?: string; message: string; reasons?: string[] }

/** The password is right, but the link in the email hasn't been pressed yet. */
export const needsConfirming = (e: SignInError) => e.code === "email_not_confirmed" || /email not confirmed/i.test(e.message);

/** The pass from the link in a password email no longer works: an hour has gone by, it was used, or a piece of it is missing. */
export const passIsOver = (e: SignInError) =>
  e.status === 401 || e.status === 403 || ["AuthSessionMissingError", "AuthInvalidJwtError"].includes(e.name ?? "") || /^(session|refresh_token)_/.test(e.code ?? "");

function tooWeak({ message, reasons = [] }: SignInError) {
  const more = [
    reasons.includes("length") && `Use at least ${message.match(/at least (\d+) characters/)?.[1] ?? 8} characters.`,
    reasons.includes("characters") && "Mix small letters, capital letters, numbers and symbols.",
    reasons.includes("pwned") && "It's on a list of leaked passwords, so choose another one.",
  ].filter(Boolean);
  return ["That password is too easy to guess.", ...(more.length ? more : ["Choose another one."])].join(" ");
}

export function inPlainWords(e: SignInError) {
  if (/only request this after/i.test(e.message)) return "Please wait a minute before you ask for another email.";
  if (e.code === "invalid_credentials") return "That email address or password isn't right.";
  if (e.code === "weak_password") return tooWeak(e);
  if (e.code === "same_password") return "That's already your password. Sign in with it, or choose another one.";
  if (e.code === "over_request_rate_limit") return "Too many tries in a short time. Please wait a few minutes and try again.";
  // Without an email service of its own, a project only writes to its team, and only a few times an hour.
  if (e.code === "over_email_send_rate_limit" || e.code === "email_address_not_authorized") return "We can't send emails right now. Please try again later.";
  // The library has no words for these two: it says "{}" or "Failed to fetch".
  if (e.status && e.status >= 500) return "Something went wrong on our side. Please try again in a few minutes.";
  if (e.name === "AuthRetryableFetchError") return "We can't reach our sign-in service. Check your internet connection and try again.";
  return e.message;
}

/** What the link in the email says when it comes back to us, after the ? or after the #. */
export function fromEmail(address: string): "confirmed" | "too late" | null {
  const { searchParams, hash } = new URL(address), after = new URLSearchParams(hash.slice(1));
  const has = (key: string) => searchParams.has(key) || after.has(key);
  return has("error") || has("error_code") ? "too late" : has("code") || has("access_token") ? "confirmed" : null;
}
/** The same address without what the email's link added, so it isn't read twice or kept in the browser's history. */
export function withoutEmailParts(address: string) {
  const url = new URL(address);
  for (const key of ["code", "error", "error_code", "error_description", "sb"]) url.searchParams.delete(key);
  url.hash = "";
  return url.toString();
}

/** What somebody brings along to the password page: the pass from the link, word that the link is too old, or the address they typed on the page before. */
export function toPasswordPage(address: string): { pass: string | null; late: boolean; email: string } {
  const { searchParams, hash } = new URL(address), after = new URLSearchParams(hash.slice(1));
  return { pass: after.get("access_token"), late: ["error", "error_code"].some((key) => searchParams.has(key) || after.has(key)), email: after.get("for") ?? "" };
}
/** The way to that page. The typed address goes after the #: that part never leaves the browser. */
export const passwordPage = (email: string) => "/password" + (email.trim() ? "#for=" + encodeURIComponent(email.trim()) : "");

/** A link in an email ends on the home page when Supabase doesn't know a better one. Where it goes on from there. next.config.js does this for links that say it after a ?. */
export function onFromHome(hash: string): string | null {
  const after = new URLSearchParams(hash.slice(1)), pass = after.has("access_token");
  if (after.has("error_code") || (pass && after.get("type") === "recovery")) return "/password" + hash;
  return pass ? "/login" + hash : null;
}
