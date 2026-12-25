// Where a visit came from, for the numbers in the admin area: the word in the link somebody used, or else the
// website that sent them. A link with a word looks like voidos.io/waitlist?from=youtube. Mailing tools write
// utm_source, and a member's invite link has a ref.

/** Small letters, digits, dots and dashes, so "YouTube " and "youtube" are the same. */
export const sourceWord = (text: string) => text.trim().toLowerCase().replace(/[^a-z0-9.-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

const bare = (host: string) => host.replace(/^www\./, "");
let source: string | null | undefined; // It isn't kept anywhere: known while they move around the site, until a page is loaded again.

export function visitSource(): string | null {
  if (source !== undefined) return source;
  source = null;
  try {
    const link = new URLSearchParams(location.search);
    const host = document.referrer ? new URL(document.referrer).hostname : "";
    source = sourceWord(link.get("from") || link.get("utm_source") || (link.has("ref") ? "invite" : "")) || (bare(host) === bare(location.hostname) ? null : sourceWord(host)) || null;
  } catch {
    // An address that can't be read: not known.
  }
  return source;
}
