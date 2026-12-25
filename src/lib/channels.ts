// Names for where people come from. The database keeps the address of a website or the word in a link
// (visit-source.ts). One channel has many addresses, and here they come together under one name.
// The database uses the same patterns, so they only hold what both understand.
const CHANNELS: Record<string, string> = {
  YouTube: "(^|\\.)(youtube\\.com|youtu\\.be)$|\\.android\\.youtube$|^(youtube|yt)$",
  Instagram: "(^|\\.)instagram\\.com$|^com\\.instagram\\.|^(instagram|insta|ig(-.*)?)$",
  X: "(^|\\.)(x|twitter)\\.com$|^t\\.co$|^com\\.twitter\\.|^(x|twitter)$",
  LinkedIn: "(^|\\.)linkedin\\.com$|^lnkd\\.in$|^com\\.linkedin\\.|^linkedin$",
  Facebook: "(^|\\.)(facebook\\.com|fb\\.me|messenger\\.com)$|^com\\.facebook\\.|^(facebook|fb)$",
  Threads: "(^|\\.)threads\\.(net|com)$|^threads$",
  TikTok: "(^|\\.)tiktok\\.com$|^tiktok$",
  Reddit: "(^|\\.)reddit\\.com$|^com\\.reddit\\.|^reddit$",
  Kickstarter: "(^|\\.)kickstarter\\.com$|^kickstarter$",
  Google: "^(?!(mail|com)\\.)([a-z0-9-]+\\.)*google(\\.[a-z]+)+$|\\.googlequicksearchbox$|^google$",
  Bing: "(^|\\.)bing\\.com$|^bing$",
  DuckDuckGo: "(^|\\.)duckduckgo\\.com$|^duckduckgo$",
  ChatGPT: "(^|\\.)(chatgpt|openai)\\.com$|^chatgpt$",
  Email: "^mail\\.google\\.com$|^outlook\\.|(^|\\.)mail\\.yahoo\\.com$|\\.android\\.gm$|^(e-?mail|newsletter)$",
  "Invite link": "^invite$",
};

export const UNKNOWN = "Direct or unknown";
const NAMED = Object.entries(CHANNELS).map(([name, pattern]) => [name, new RegExp(pattern, "i")] as const);

/** The name for what the database keeps. A website or word without a name here stays as it is. */
export const channelName = (source: string | null | undefined) => !source ? UNKNOWN : NAMED.find(([, pattern]) => pattern.test(source))?.[0] ?? source.replace(/^www\./, "");

/** What to ask the database for, for one name. */
export const channelPattern = (name: string) => name === UNKNOWN ? "" : CHANNELS[name] ?? `^(www\\.)?${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`;

export type Came = { name: string; visitors: number; joined: number };

/** Visitors and new people on the waitlist, per channel. The biggest first. */
export function byChannel(sources: { name: string; visitors: number }[], joined: { name: string; joined: number }[]): Came[] {
  const rows = new Map<string, Came>();
  const row = (source: string) => { const name = channelName(source); if (!rows.has(name)) rows.set(name, { name, visitors: 0, joined: 0 }); return rows.get(name)!; };
  for (const s of sources) row(s.name).visitors += s.visitors;
  for (const j of joined) row(j.name).joined += j.joined;
  return [...rows.values()].sort((a, b) => b.visitors - a.visitors || b.joined - a.joined || a.name.localeCompare(b.name));
}

/** Places to post, and the word their link carries. */
export const POSTS = [["YouTube", "youtube"], ["Instagram", "instagram"], ["X", "x"], ["LinkedIn", "linkedin"], ["Facebook", "facebook"], ["TikTok", "tiktok"], ["Email", "email"]] as const;
