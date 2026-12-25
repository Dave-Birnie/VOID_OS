// The periods in Analytics. A day begins at midnight where Dave lives, whatever clock the server has.
export const TIME_ZONE = "America/Toronto";

export const PERIODS = { today: "Today", "7d": "7 days", "30d": "30 days", "90d": "90 days", "12m": "12 months", all: "All" } as const;
export type PeriodId = keyof typeof PERIODS;
export type Step = "hour" | "day" | "week" | "month";
/** Days are written 2026-12-25. No first day: from the start. No `before`: nothing to compare with. */
export interface Period { id: PeriodId | "dates"; from: string | null; to: string; step: Step; before: string | null }

const CLOCK = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
/** The time on the clock in Toronto: 2026-12-25T15:40 */
export function clock(now = new Date()) {
  const p = Object.fromEntries(CLOCK.formatToParts(now).map(({ type, value }) => [type, value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
export const today = (now = new Date()) => clock(now).slice(0, 10);
const DAY = 86_400_000, at = (day: string) => Date.parse(day + "T00:00:00Z");
export const addDays = (day: string, n: number) => new Date(at(day) + n * DAY).toISOString().slice(0, 10);
export const addMonths = (day: string, n: number) => new Date(Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1 + n, 1)).toISOString().slice(0, 10);
const isDay = (text: unknown): text is string => typeof text === "string" && /^20\d\d-\d\d-\d\d$/.test(text) && !Number.isNaN(at(text)) && new Date(at(text)).toISOString().startsWith(text);

/** What somebody asked for in the address. Anything odd becomes the last 30 days. */
export function periodFor(asked: { period?: unknown; from?: unknown; to?: unknown }, now = new Date()): Period {
  const last = today(now), back = (days: number, id: PeriodId): Period => ({ id, from: addDays(last, 1 - days), to: last, step: days === 1 ? "hour" : "day", before: addDays(last, 1 - 2 * days) });
  if (isDay(asked.from) && isDay(asked.to)) {
    const [from, end] = [asked.from, asked.to].sort(), to = end > last ? last : end, days = Math.round((at(to) - at(from)) / DAY) + 1;
    if (days > 0) return { id: "dates", from, to, step: days < 3 ? "hour" : days < 100 ? "day" : days < 400 ? "week" : "month", before: addDays(from, -days) };
  }
  if (asked.period === "today") return back(1, "today");
  if (asked.period === "7d") return back(7, "7d");
  if (asked.period === "90d") return back(90, "90d");
  if (asked.period === "12m") return { id: "12m", from: addMonths(last, -11), to: last, step: "month", before: addMonths(last, -23) };
  if (asked.period === "all") return { id: "all", from: null, to: last, step: "month", before: null };
  return back(30, "30d");
}

// Some browsers put a narrow space before AM and PM. The server doesn't, and both have to write the same.
const say = (when: string, how: Intl.DateTimeFormatOptions) => new Date(when.length > 10 ? when + ":00Z" : when + "T00:00:00Z").toLocaleString("en-US", { ...how, timeZone: "UTC" }).replace(/\u202f/g, " ");
/** "Dec 25", or with the year. */
export const dayText = (day: string, year = false) => say(day, { month: "short", day: "numeric", year: year ? "numeric" : undefined });
/** "Dec 1 – Dec 25, 2026" */
export const rangeText = (from: string, to: string) => from === to ? dayText(to, true) : `${dayText(from, from.slice(0, 4) !== to.slice(0, 4))} – ${dayText(to, true)}`;
/** One step of the chart in words. `short` is for the line under it. */
export function stepText(when: string, step: Step, short = false) {
  if (step === "hour") return short ? say(when, { hour: "numeric" }) : `${say(when, { weekday: "short", month: "short", day: "numeric" })}, ${say(when, { hour: "numeric" })}`;
  if (step === "month") return say(when, { month: "short", year: short ? undefined : "numeric" });
  return (step === "week" && !short ? "Week of " : "") + say(when, { weekday: step === "day" && !short ? "short" : undefined, month: "short", day: "numeric" });
}
