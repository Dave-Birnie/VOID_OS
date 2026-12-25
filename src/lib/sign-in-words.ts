// What the sign-in page says when an email is needed. Supabase's own words don't tell people what to do next.
export interface SignInError { code?: string; status?: number; name?: string; message: string }

/** The password is right, but the link in the email hasn't been pressed yet. */
export const needsConfirming = (e: SignInError) => e.code === "email_not_confirmed" || /email not confirmed/i.test(e.message);

export function inPlainWords(e: SignInError) {
  if (/only request this after/i.test(e.message)) return "Please wait a minute before you ask for another email.";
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
