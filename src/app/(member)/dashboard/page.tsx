import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight, CircleCheckBig, CircleDashed } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getUserAndProfile } from "@/lib/auth";
import { friendsText, getActiveAppIds, getAppSettings, getBadges, getFriends, getLook } from "@/lib/userApps";
import { APP_CATALOG, STAGES, appName, packageFor, picks } from "@/lib/appCatalog";
import { BADGES } from "@/lib/badges";
import { REFERRAL_TIERS, referralStanding } from "@/lib/referralTiers";
import { parseInspirations, quoteForDay, todayKey, verseForDay } from "@/lib/inspirations";
import { getLatestPosts } from "@/lib/blog";
import { tierPrice } from "@/lib/campaign";
import { PRODUCT_NUMBERS } from "@/lib/numbers";
import { siteConfig } from "@/lib/site";
import { AppIcon } from "@/components/AppIcon";
import { Board, type BoardItem } from "@/components/member/Board";
import { JoinWaitlist } from "@/components/member/JoinWaitlist";
import { Greeting, LocalTime } from "@/components/member/LocalTime";
import { ShareLink } from "@/components/member/ShareLink";

export const metadata = { title: "Home" };

export default async function DashboardPage() {
  const { user, profile } = await getUserAndProfile();
  const supabase = await createClient(), me = { id: user!.id, handle: profile?.handle, role: profile?.role };
  const asked = getBadges(supabase, me.id);
  const [badges, friends, picked, settings, look, { data: words }, { data: own }, { data: board }, { data: logs }, posts] = await Promise.all([
    asked, getFriends(supabase, me, asked), getActiveAppIds(supabase, me.id), getAppSettings(supabase, me.id), getLook(me.id),
    supabase.from("site_content").select("body").eq("key", "inspirations").maybeSingle(),
    supabase.from("profiles").select("referral_code, avatar_url, bio").eq("id", me.id).single(),
    supabase.rpc("leaderboard", { p_sort: "referrals", p_limit: 200 }),
    supabase.from("devlogs").select("id, title, created_at").order("created_at", { ascending: false }).limit(1),
    getLatestPosts(2),
  ]);

  // Badges we don't know (an old one in the database) aren't counted, or "9 of 10" could never become 10.
  const mine = BADGES.filter((b) => badges.has(b.id)), { apps, gone } = picks(picked), standing = referralStanding(friends.count);
  const day = todayKey(), { verses, quotes } = parseInspirations(words?.body ?? "");
  const said = [settings.today?.verses !== false && verseForDay(day, verses), settings.today?.quotes !== false && quoteForDay(day, quotes)].filter((x) => !!x);

  const steps = [
    { done: !!me.handle, name: "Choose a @handle", why: "It gives you a public page and a place on the leaderboard.", href: "/dashboard/settings#profile" },
    { done: !!own?.avatar_url && !!own?.bio, name: "Add a picture and a bio", why: "So people see who you are.", href: "/dashboard/settings#profile" },
    { done: picked.size > 0, name: "Pick your apps", why: "Then you see here when they're planned.", href: "/dashboard/store" },
    { done: friends.count > 0, name: "Bring in a friend", why: "You both get a badge.", href: "#unlock-path" },
  ];

  const boxes: BoardItem[] = [
    { id: "numbers", name: "Your numbers", wide: true, node: <Numbers friends={friends} next={standing.next} rank={rankOf(board, me.handle)} badges={mine.length} picked={picked.size} listed={apps.length} best={packageFor(apps)} handle={!!me.handle} /> },
    { id: "invite", name: "Invite friends", node: <Invite code={own?.referral_code ?? ""} friends={friends} next={standing.next} handle={!!me.handle} /> },
    { id: "badges", name: "Badges", node: <Badges badges={badges} count={mine.length} /> },
    { id: "apps", name: "Your apps", node: <Apps apps={apps} gone={gone} names={settings.app_names} /> },
    { id: "progress", name: "VOID OS so far", node: <Progress day={day} log={logs?.[0]} posts={posts} /> },
  ];
  if (steps.some((s) => !s.done)) boxes.unshift({ id: "start", name: "Getting started", wide: true, node: <Start steps={steps} /> });
  if (!settings.waitlist && user!.email) boxes.unshift({ id: "waitlist", name: "Kickstarter waitlist", wide: true, node: <Box title="Be first in line for the Kickstarter"><JoinWaitlist email={user!.email} /></Box> });

  return (
    <Board saved={settings.board} items={boxes}
      head={<Greeting name={look.nickname || profile?.full_name?.split(" ")[0] || "friend"} />}
      under={said.length > 0 && <div className={`m-verses${said.length > 1 ? " two" : ""}`}>{said.map((s) => <blockquote key={s.text}>{s.text}{s.attribution && <cite>{s.attribution}</cite>}</blockquote>)}</div>}
    />
  );
}

/** Where someone is on the leaderboard, in words. */
function rankOf(rows: { rank: number; handle: string }[] | null, handle?: string | null) {
  if (!handle) return { value: "–", note: "Choose a @handle to join in", href: "/dashboard/settings#profile" };
  if (!rows) return { value: "–", note: "Can't be read right now" };
  const row = rows.find((r) => r.handle.toLowerCase() === handle.toLowerCase());
  if (row) return { value: `#${row.rank}`, of: `of ${rows.length}${rows.length === 200 ? "+" : ""}`, note: "On the leaderboard" };
  return rows.length >= 200 ? { value: "200+", note: "On the leaderboard" } : { value: "Off", note: "You're hidden. Change it in Settings", href: "/dashboard/settings#profile" };
}

function Box({ id, title, side, children }: { id?: string; title: string; side?: ReactNode; children: ReactNode }) {
  return <section id={id} className="m-box"><header><h2>{title}</h2>{side && <div>{side}</div>}</header>{children}</section>;
}

type FriendsProps = { friends: { count: number; exact: boolean }; next: ReturnType<typeof referralStanding>["next"] };

function Numbers({ friends, next, handle, rank, badges, picked, listed, best }: FriendsProps & { handle: boolean; rank: { value: string; of?: string; note: string; href?: string }; badges: number; picked: number; listed: number; best: string | null }) {
  const tiles = [
    { href: "#unlock-path", name: "Friends joined", value: friends.count + (friends.exact ? "" : "+"), note: !friends.exact ? (handle ? "At least. The exact number can't be read right now" : "Choose a @handle for the exact number") : next ? `${next.count - friends.count} more for ${next.name}` : "Every step reached" },
    { href: rank.href ?? "/leaderboard", name: "Your rank", value: rank.value, of: rank.of, note: rank.note },
    { href: "#badges", name: "Badges", value: badges, of: `of ${BADGES.length}`, note: badges === BADGES.length ? "You have them all" : `${BADGES.length - badges} left to earn` },
    { href: "/dashboard/store", name: "Apps picked", value: picked, note: listed < picked ? `${listed || "None"} on the list right now` : best ? `All in ${best}` : "Which ones do you want?" },
  ];
  return (
    <div className="m-tiles">
      {tiles.map((t) => <Link key={t.name} href={t.href} className="m-tile"><span>{t.name}</span><strong>{t.value}{t.of && <small> {t.of}</small>}</strong><span>{t.note}</span></Link>)}
    </div>
  );
}

function Start({ steps }: { steps: { done: boolean; name: string; why: string; href: string }[] }) {
  const done = steps.filter((s) => s.done).length;
  return (
    <Box title="Getting started" side={`${done} of ${steps.length} done`}>
      <ul className="m-steps">
        {steps.map((s) => <li key={s.name}>{s.done
          ? <div><CircleCheckBig className="m-good" aria-hidden="true" /><span>{s.name}<span className="sr-only"> (done)</span></span></div>
          : <Link href={s.href}><CircleDashed aria-hidden="true" /><span>{s.name}<small>{s.why}</small></span><ChevronRight aria-hidden="true" /></Link>}</li>)}
      </ul>
    </Box>
  );
}

function Invite({ code, friends, next, handle }: FriendsProps & { code: string; handle: boolean }) {
  return (
    <Box id="unlock-path" title="Invite friends" side={<>{friendsText(friends)} joined</>}>
      <p className="m-soft mb-3">Send your link to someone who would like VOID OS. When they create an account, you both get a badge.</p>
      {code && <ShareLink link={`${siteConfig.url}/?ref=${code}`} />}
      {!friends.exact && !handle && <p className="m-soft m-small mt-3"><Link href="/dashboard/settings#profile" className="m-link">Choose a @handle</Link> to see the exact number.</p>}
      <ol className="m-ladder mt-5">
        {REFERRAL_TIERS.map((t) => {
          const done = friends.count >= t.count;
          return (
            <li key={t.count} className={done ? "done" : t === next ? "next" : undefined}>
              <i aria-hidden="true">{done ? "✓" : t.count}</i>
              <div>
                <h3>{t.name} <span className="m-soft font-normal">· {t.count} {t.count === 1 ? "friend" : "friends"}</span><span className="sr-only">{done ? " (reached)" : ""}</span></h3>
                <p>{t.perk}</p>
                {t === next && <div className="m-track" role="img" aria-label={`${friends.count} of ${t.count}`}><i style={{ width: `${(friends.count / t.count) * 100}%` }} /></div>}
              </div>
            </li>
          );
        })}
      </ol>
    </Box>
  );
}

function Badges({ badges, count }: { badges: Map<string, string>; count: number }) {
  return (
    <Box id="badges" title="Badges" side={`${count} of ${BADGES.length}`}>
      <ul className="m-badges">
        {BADGES.map((b) => {
          const got = badges.get(b.id), inside = <><i aria-hidden="true">{b.emoji}</i><span><b>{b.name}{got && <span className="m-soft m-small font-normal"> · <LocalTime at={got} /></span>}</b><small>{got ? b.done : b.todo}</small></span></>;
          return <li key={b.id} className={got ? undefined : "open"}>{!got && b.href ? <Link href={b.href}>{inside}</Link> : <div>{inside}</div>}</li>;
        })}
      </ul>
    </Box>
  );
}

function Apps({ apps, gone, names }: { apps: typeof APP_CATALOG; gone: { id: string; name: string }[]; names?: Record<string, string> }) {
  const best = packageFor(apps);
  return (
    <Box title="Your apps" side={<Link href="/dashboard/store" className="m-link">{apps.length ? "Change" : "Pick apps"}</Link>}>
      <p className="m-soft mb-4">{best ? <>The smallest package with everything you picked{gone.length > 0 && " from the list"} is <Link href="/kickstarter" className="m-link">{best}</Link>{apps.every((a) => a.stage === 0) && `, or ${tierPrice("Early Bird")} while there are spots`}.</> : "Pick the apps you're looking forward to, and you see here when they're planned."}</p>
      <div className="m-stages">
        {STAGES.map((s, stage) => {
          const all = APP_CATALOG.filter((a) => a.stage === stage).length, yours = apps.filter((a) => a.stage === stage);
          return (
            <div key={s.title}>
              <h3>{s.title}<span className="m-soft font-normal">{yours.length} of {all}</span></h3>
              <div className="m-track" aria-hidden="true"><i style={{ width: `${(yours.length / all) * 100}%` }} /></div>
              <p>{s.goal} · {tierPrice(s.tier)}</p>
              {yours.length > 0 && <div className="m-apps">{yours.map((a) => <Link key={a.id} href={`/apps/${a.slug}`}><span className="m-app-icon h-5 w-5"><AppIcon slug={a.slug} pillar={a.pillar} /></span>{appName(a, names)}</Link>)}</div>}
            </div>
          );
        })}
      </div>
      <p className="m-soft m-small mt-4">These are goals, not final dates and prices.{gone.length > 0 && ` You also picked ${gone.map((g) => names?.[g.id] || g.name).join(" and ")}, not on the list right now.`}</p>
    </Box>
  );
}

function Progress({ day, log, posts }: { day: string; log?: { id: string; title: string; created_at: string }; posts: { slug: string; title: string; at: string }[] }) {
  // Another app every day, in the same order for everyone.
  const app = APP_CATALOG[Math.floor(Date.parse(day) / 86_400_000) % APP_CATALOG.length];
  const latest = [...(log ? [{ href: "/dev-journey", title: log.title, at: log.created_at, kind: "Dev log" }] : []), ...posts.map((p) => ({ href: `/blog/${p.slug}`, title: p.title, at: p.at, kind: "Article" }))]
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  return (
    <Box title="VOID OS so far">
      <dl className="m-facts">{PRODUCT_NUMBERS.filter((x) => x.n > 0).map((x) => <div key={x.what}><dt>{x.what}</dt><dd>{x.n.toLocaleString("en-CA")}</dd></div>)}</dl>
      <Link href={`/apps/${app.slug}`} className="m-look">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/demos/${app.slug}.webp`} width={800} height={1200} loading="lazy" decoding="async" alt="" />
        <span><small>Today&apos;s look inside</small><b>{app.name}</b><small>{app.label}. A recording of our test build, with sample data.</small><span className="m-link">Watch it work</span></span>
      </Link>
      <h3 className="mb-1 mt-5">The latest</h3>
      <div className="m-latest">
        {latest.map((x) => <Link key={x.href} href={x.href}><span className="what">{x.title}</span><span className="when">{x.kind} · <LocalTime at={x.at} /></span></Link>)}
      </div>
      <p className="m-soft m-small mt-3">Every app runs in our test build and is still being tested.</p>
    </Box>
  );
}
