import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getUserAndProfile } from "@/lib/auth";
import { Avatar } from "@/components/Avatar";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "Who brought the most friends to VOID OS, and who earned the most badges.",
};

type Row = { rank: number; handle: string; full_name: string | null; avatar_url: string | null; is_founding_backer: boolean; referral_count: number; badge_count: number };
const TABS = [
  { id: "referrals", label: "Friends", of: (r: Row) => r.referral_count, one: "friend", many: "friends" },
  { id: "badges", label: "Badges", of: (r: Row) => r.badge_count, one: "badge", many: "badges" },
] as const;

export default async function LeaderboardPage({ searchParams }: { searchParams: Promise<{ by?: string }> }) {
  const asked = (await searchParams).by, tab = TABS.find((t) => t.id === asked) ?? TABS[0];
  const supabase = await createClient();
  const [{ data }, { user, profile }] = await Promise.all([supabase.rpc("leaderboard", { p_sort: tab.id, p_limit: 100 }), getUserAndProfile()]);
  const rows = (data as Row[]) ?? [], most = Math.max(1, ...rows.map(tab.of)), brought = rows.reduce((n, r) => n + r.referral_count, 0);
  const handle = profile?.handle?.toLowerCase(), at = rows.findIndex((r) => r.handle.toLowerCase() === handle);

  let you: ReactNode;
  if (!user) you = <><Link href="/login" className="m-link">Join or sign in</Link> to get your own invite link and a place here.</>;
  else if (!handle) you = <><Link href="/dashboard/settings#profile" className="m-link">Choose a @handle</Link> to get a place on the board.</>;
  else if (at < 0) you = rows.length >= 100 ? <>You&apos;re not in the first 100 yet. <Link href="/dashboard#unlock-path" className="m-link">Invite a friend</Link></> : <>You&apos;re hidden from the board. <Link href="/dashboard/settings#profile" className="m-link">Change it in Settings</Link></>;
  else {
    const above = rows[at - 1], need = above ? tab.of(above) - tab.of(rows[at]) + 1 : 0;
    you = <><strong>You&apos;re number {rows[at].rank} of {rows.length}{rows.length === 100 && "+"}.</strong> {above ? <>{need} more {need === 1 ? tab.one : tab.many} and you pass {above.full_name || `@${above.handle}`}.</> : "Nobody is ahead of you."} <Link href={tab.id === "badges" ? "/dashboard#badges" : "/dashboard#unlock-path"} className="m-link">{tab.id === "badges" ? "See what to earn next" : "Invite a friend"}</Link></>;
  }

  return (
    <div className="m-narrow">
      <div className="m-top">
        <div>
          <h1>Leaderboard</h1>
          <p>{rows.length} {rows.length === 1 ? "person is" : "people are"} on the board. {brought} {brought === 1 ? "friend" : "friends"} joined with their links.</p>
        </div>
      </div>
      <p className="m-box mb-4">{you}</p>
      <nav aria-label="Sort by" className="m-chips mb-4">
        {TABS.map((t) => <Link key={t.id} href={t === TABS[0] ? "/leaderboard" : `/leaderboard?by=${t.id}`} className="m-chip" aria-current={t === tab || undefined}>{t.label}</Link>)}
      </nav>
      {rows.length === 0 ? <p className="m-empty">Nobody is on the board yet. The first one with a @handle takes first place.</p> : (
        <ol className="m-ranks">
          {rows.map((r, i) => (
            <li key={r.handle}>
              <Link href={`/u/${r.handle}`} className={i === at ? "m-rank me" : "m-rank"}>
                <b><span className="sr-only">Number </span>{r.rank}</b>
                <Avatar name={r.full_name || r.handle} src={r.avatar_url} handle={r.handle} size={40} />
                <span>
                  <span className="font-semibold">{r.full_name || `@${r.handle}`}{r.is_founding_backer && <span title="Founding Backer"> 👑<span className="sr-only"> Founding Backer</span></span>}{i === at && <span className="m-soft font-normal"> · you</span>}</span>
                  <span className="m-soft m-small">@{r.handle}</span>
                </span>
                <strong>{tab.of(r)}<span className="sr-only"> {tab.of(r) === 1 ? tab.one : tab.many}</span></strong>
                {tab.of(r) > 0 && <span className="m-track" aria-hidden="true"><i style={{ width: `${(tab.of(r) / most) * 100}%` }} /></span>}
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
