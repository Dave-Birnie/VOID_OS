import type { Metadata } from "next";
import { X } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Frame } from "@/components/admin/Frame";
import { Hours } from "@/components/admin/Hours";
import { LinkMaker } from "@/components/admin/LinkMaker";
import { Numbers, type Count, type Slot } from "@/components/admin/Numbers";
import { AdminPage } from "@/components/admin/Page";
import { BUTTON, CARD, NotHere, Pick } from "@/components/admin/parts";
import { Ranks, type List } from "@/components/admin/Ranks";
import { getApp } from "@/lib/appCatalog";
import { UNKNOWN, byChannel, channelPattern } from "@/lib/channels";
import { getProductFeature } from "@/lib/marketingCatalog";
import { PERIODS, TIME_ZONE, addDays, addMonths, clock, dayText, periodFor, rangeText, today, type PeriodId } from "@/lib/periods";

export const metadata: Metadata = { title: "Analytics" };
export const dynamic = "force-dynamic";

type Named = { name: string; visitors: number };
/** The answer of analytics_report (supabase/migrations/20261225210000_admin_waitlist_and_numbers.sql). */
interface Report {
  from: string; to: string; until: string; before_from: string | null; before_until: string | null; totals: Count; before: Count | null; one_page: number; series: Slot[];
  pages: (Named & { views: number })[]; arrived: Named[]; sources: Named[]; joined_from: { name: string; joined: number }[]; countries: Named[]; devices: Named[];
  hours: { day: number; part: number; visitors: number }[]; here_now: number;
  members: { all: number; day: number; week: number; month: number; invited: number; messages: number; apps: { name: string; members: number }[] };
}

const CHOICES = ["source", "country", "device", "page"] as const;
const DEVICES: Record<string, string> = { mobile: "Phone or tablet", desktop: "Computer" };
const PAGES: Record<string, string> = { "/": "Home page", "/kickstarter": "Kickstarter page", "/apps": "All apps", "/blog": "All articles", "/privacy": "Privacy", "/login": "Sign in", "/dashboard": "Members: Home", "/dashboard/store": "Members: Apps", "/dashboard/settings": "Members: Settings", "/dev-journey": "Members: Dev Journey", "/community-chat": "Members: Chat", "/leaderboard": "Leaderboard" };
const NONE = "unknown"; // In the address of the page, for a country or device that isn't known.
const regions = new Intl.DisplayNames(["en"], { type: "region" });
const country = (code: string) => { try { return code && code !== NONE ? regions.of(code) ?? code : "Not known"; } catch { return code; } };
const device = (kind: string) => DEVICES[kind] ?? "Not known";
const words = (id: string) => id.charAt(0).toUpperCase() + id.slice(1).replace(/[_-]+/g, " ");
const share = (part: number, whole: number) => { if (!whole) return "–"; const p = (part / whole) * 100; return `${p > 0 && p < 10 ? p.toFixed(1) : Math.round(p)}%`; };

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams, one = (key: string) => { const v = query[key]; return typeof v === "string" && v.length <= 200 ? v : undefined; };
  const period = periodFor({ period: one("period"), from: one("from"), to: one("to") }), mine = one("mine") === "1";
  const chosen = Object.fromEntries(CHOICES.flatMap((c) => (one(c) ? [[c, one(c)!]] : []))) as Partial<Record<(typeof CHOICES)[number], string>>;

  // The address for another choice: what is chosen now, with the changes. null takes something away.
  const now: Record<string, string | null | undefined> = { ...(period.id === "dates" ? { from: period.from, to: period.to } : { period: period.id === "30d" ? null : period.id }), mine: mine ? "1" : null, ...chosen };
  const to = (change: Record<string, string | null>) => {
    const next = new URLSearchParams(Object.entries({ ...now, ...change }).filter((e): e is [string, string] => !!e[1])).toString();
    return "/admin/analytics" + (next && "?" + next);
  };

  const supabase = await createClient();
  const known = (value?: string) => value === undefined ? null : value === NONE ? "" : value;
  const { data, error } = await supabase.rpc("analytics_report", {
    p_from: period.from, p_to: period.to, p_step: period.step, p_before: period.before, p_tz: TIME_ZONE, p_mine: mine,
    p_source: chosen.source ? channelPattern(chosen.source) : null, p_country: known(chosen.country), p_device: known(chosen.device), p_page: chosen.page ?? null,
  });
  if (error || !data) return <AdminPage title="Analytics"><NotHere script={error?.code === "PGRST202"} /></AdminPage>;

  const r = data as Report, slug = (path: string) => path.match(/^\/blog\/([^/]+)$/)?.[1];
  const slugs = r.pages.map((p) => slug(p.name)).filter((s) => s !== undefined);
  const { data: posts } = slugs.length ? await supabase.from("blog_posts").select("slug,title").in("slug", slugs) : { data: [] };
  const titles = new Map((posts ?? []).map((p) => [p.slug as string, p.title as string]));
  const pageName = (path: string) => PAGES[path] ?? titles.get(slug(path) ?? "") ?? getProductFeature(path.match(/^\/apps\/([^/]+)$/)?.[1] ?? "")?.name ?? path;

  const row = (key: (typeof CHOICES)[number], value: string, name: string, values: number[], title?: string) => ({ name, title, values, on: chosen[key] === value, to: to({ [key]: chosen[key] === value ? null : value }) });
  const pages = (all: Named[]) => all.map((p) => row("page", p.name, pageName(p.name), [p.visitors], p.name));
  const lists = (tab: string, first: string, rows: List["rows"], empty = "Nothing in this period.", columns = ["Visitors"]): List => ({ tab, first, columns, rows, empty });
  const sources = byChannel(r.sources, r.joined_from), names: Record<string, string> = { source: chosen.source ?? "", country: country(chosen.country ?? ""), device: device(chosen.device ?? ""), page: pageName(chosen.page ?? "") };

  // Accounts have no source, and nobody's country or device is kept with a sign-up: those numbers only show where they are right.
  const shown = [...(["visitors", "views"] as const), ...(chosen.country || chosen.device || chosen.page ? [] : ["joined" as const]), ...(Object.keys(chosen).length ? [] : ["accounts" as const])];
  const clockNow = clock(new Date(r.until)), slots = r.series.filter((s) => s.at <= clockNow);
  const n = r.totals, days = period.from ? Math.round((Date.parse(period.to) - Date.parse(period.from)) / 86_400_000) + 1 : 0;
  const beforeName = period.id === "today" ? "Yesterday" : period.id === "12m" ? "The 12 months before" : days === 1 ? "The day before" : `The ${days} days before`;
  // A week or a month at either end can be there in part only.
  const open = r.to >= today(), first = slots[0]?.at.slice(0, 10) ?? r.from, last = slots.at(-1)?.at.slice(0, 10) ?? r.to;
  const full = period.step === "week" ? addDays(last, 6) : period.step === "month" ? addDays(addMonths(last, 1), -1) : last;
  const starts = first < r.from ? `, from ${dayText(r.from)}` : "", ends = open ? " so far" : full > r.to ? `, until ${dayText(r.to)}` : "";
  const facts = [
    !chosen.page && [n.visitors ? (n.views / n.visitors).toFixed(1) : "–", "pages per visitor"], [share(r.one_page, n.visitors), "looked at one page only"],
    shown.includes("joined") && [share(n.joined, n.visitors), "joined the waitlist"], open && !Object.keys(chosen).length && [String(r.here_now), "here in the last 30 minutes"],
  ].filter((f): f is [string, string] => !!f);

  return (
    <AdminPage title="Analytics">
      <Frame>
        <nav aria-label="Period" className="mt-5 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
          {(Object.keys(PERIODS) as PeriodId[]).map((id) => <Pick key={id} on={id === period.id} to={to({ period: id === "30d" ? null : id, from: null, to: null })} className={"flex min-h-11 items-center justify-center rounded-xl border px-4 text-sm font-bold transition-colors " + (id === period.id ? "border-void-purple bg-violet-700 text-white" : "border-zinc-700 text-zinc-200 hover:border-zinc-500")}>{PERIODS[id]}</Pick>)}
        </nav>
        <details className="mt-1" open={period.id === "dates"}>
          <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-purple-300 hover:text-white">Other dates</summary>
          <form action="/admin/analytics" className="flex flex-wrap items-end gap-3 pb-2">
            {(["from", "to"] as const).map((key) => <label key={key} className="flex-1 text-xs capitalize text-zinc-400 sm:flex-none">{key}<input type="date" name={key} required max={today()} defaultValue={(key === "from" ? r.from : r.to)} className="mt-1 block min-h-11 w-full rounded-xl border border-zinc-600 bg-black/60 px-3 text-sm text-white [color-scheme:dark]" /></label>)}
            {Object.entries({ ...chosen, mine: mine ? "1" : "" }).map(([key, value]) => value && <input key={key} type="hidden" name={key} value={value} />)}
            <button type="submit" className={BUTTON}>Show</button>
          </form>
        </details>

        <p role="status" className="mt-1 text-sm leading-relaxed text-zinc-300">
          {rangeText(r.from, r.to)}{r.before_from && r.before_until && <span className="text-zinc-400">, compared with {rangeText(r.before_from, clock(new Date(Date.parse(r.before_until) - 1000)).slice(0, 10))}</span>}
        </p>
        <p className="text-sm leading-relaxed text-zinc-400">{mine ? "Your own visits are counted too." : "Visits you make while signed in are left out."} <Pick to={to({ mine: mine ? null : "1" })} className="inline-block py-1.5 text-purple-300 underline underline-offset-4 hover:text-white">{mine ? "Leave them out" : "Count them too"}</Pick></p>
        {Object.keys(chosen).length > 0 && (
          <ul aria-label="Only these visitors" className="mt-3 flex flex-wrap gap-2">
            {CHOICES.filter((c) => chosen[c]).map((c) => <li key={c} className="max-w-full"><Pick to={to({ [c]: null })} className="flex min-h-11 items-center gap-2 rounded-xl border border-void-purple bg-purple-500/15 px-3 text-sm text-white hover:bg-purple-500/25"><span className="truncate"><span className="capitalize text-zinc-300">{c}: </span>{names[c]}</span><X className="h-4 w-4 shrink-0" aria-label="Take this choice back" /></Pick></li>)}
          </ul>
        )}

        <Numbers totals={n} before={r.before} slots={slots} step={period.step} shown={shown} open={open} starts={starts} ends={ends} beforeName={beforeName} file={`voidos-numbers-${r.from}-to-${r.to}.csv`} />
        <dl className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {facts.map(([figure, what]) => <div key={what} className="flex flex-col-reverse justify-end rounded-2xl border border-zinc-800 px-4 py-3"><dt className="text-xs leading-relaxed text-zinc-400">{what}</dt><dd className="text-lg font-bold text-white">{figure}</dd></div>)}
        </dl>

        <div className="mt-3 grid items-start gap-3 md:grid-cols-2">
          <Ranks title="Where people come from" about="Press a row to see only those visitors." lists={[lists("Sources", "Source", sources.map((s) => row("source", s.name, s.name, shown.includes("joined") ? [s.visitors, s.joined] : [s.visitors])), "Nobody in this period.", shown.includes("joined") ? ["Visitors", "Joined"] : ["Visitors"])]}>
            <LinkMaker />
          </Ranks>
          <Ranks title="What they open" lists={[
            lists("Pages", "Page", pages(r.pages.filter((p) => !slug(p.name)))),
            lists("Articles", "Article", pages(r.pages.filter((p) => slug(p.name))), "No article was opened in this period."),
            lists("First page", "The page they came in on", pages(r.arrived)),
          ]} />
          <Ranks title="Who they are" lists={[
            lists("Country", "Country", r.countries.map((c) => row("country", c.name || NONE, country(c.name), [c.visitors]))),
            lists("Device", "Device", r.devices.map((d) => row("device", d.name || NONE, device(d.name), [d.visitors]))),
          ]} />
          <Hours cells={r.hours} />
        </div>
      </Frame>

      <h2 className="mt-10 text-lg font-black text-white">Members</h2>
      <div className="mt-3 grid items-start gap-3 md:grid-cols-2">
        <section className={CARD}>
          <h3 className="text-base font-bold text-white">{r.members.all.toLocaleString("en-US")} {r.members.all === 1 ? "member" : "members"}</h3>
          <dl className="mt-2 text-sm">
            {([["Active in the last 24 hours", r.members.day], ["Active in the last 7 days", r.members.week], ["Active in the last 30 days", r.members.month], [`New with an invite link, since ${dayText(r.from)}`, r.members.invited], [`Messages in the chat, since ${dayText(r.from)}`, r.members.messages]] as const)
              .map(([what, many]) => <div key={what} className="flex items-baseline justify-between gap-4 border-t border-zinc-800/70 py-2.5"><dt className="text-zinc-300">{what}</dt><dd className="tabular-nums text-white">{many.toLocaleString("en-US")}</dd></div>)}
          </dl>
        </section>
        <Ranks title="Apps they picked" about="What members added to their own list of apps." lists={[lists("Apps", "App", r.members.apps.map((a) => ({ name: getApp(a.name)?.name ?? words(a.name), values: [a.members] })), "Nobody has picked an app yet.", ["Members"])]} />
      </div>
      <p className="mt-8 text-xs leading-relaxed text-zinc-400">A visitor is one person on one day: someone who comes back tomorrow counts again. Search engines and other robots are left out. {UNKNOWN} means that the browser didn&apos;t say, for example after typing the address or from some apps.</p>
    </AdminPage>
  );
}
