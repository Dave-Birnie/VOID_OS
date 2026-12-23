// Cover metadata is stored alongside the Markdown to remain compatible with
// existing blog_posts rows and deployments without a schema migration.
const COVER = /^<!-- void-os-cover:(\{[^\r\n]*\}) -->\r?\n/;

export function safeImageUrl(raw: string): string | null {
  const value = raw.trim();
  if (!value || /[\u0000-\u0020\u007f"'<>\\]/.test(value)) return null;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

export function readBlogMedia(markdown: string) {
  const match = markdown.match(COVER);
  if (!match) return { coverUrl: "", coverAlt: "", body: markdown };
  try {
    const data = JSON.parse(match[1]);
    return {
      coverUrl: typeof data.url === "string" ? safeImageUrl(data.url) || "" : "",
      coverAlt: typeof data.alt === "string" ? data.alt : "",
      body: markdown.slice(match[0].length),
    };
  } catch { return { coverUrl: "", coverAlt: "", body: markdown }; }
}

export function writeBlogMedia(body: string, url: string, alt: string): string {
  const clean = safeImageUrl(url);
  if (!clean) return body;
  return '<!-- void-os-cover:' + JSON.stringify({ url: clean, alt: alt.trim() }).replace(/</g, "\\u003c").replace(/>/g, "\\u003e") + ' -->\n' + body;
}
