import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { BadgeCheck, Github, Globe, MapPin, Pencil, Shield, Youtube } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getUserAndProfile } from "@/lib/auth";
import { Avatar } from "@/components/Avatar";
import { BADGES } from "@/lib/badges";
import { referralStanding } from "@/lib/referralTiers";

type PublicProfile = {
  handle: string; full_name: string | null; avatar_url: string | null; tagline: string | null; bio: string | null; location: string | null;
  website_url: string | null; x_url: string | null; github_url: string | null; youtube_url: string | null;
  is_founding_backer: boolean; is_admin: boolean; created_at: string; apps_active: number; referral_count: number; badges: string[] | null;
};
type Props = { params: Promise<{ handle: string }> };

const fetchProfile = cache(async (handle: string): Promise<PublicProfile | null> => {
  const { data } = await (await createClient()).rpc("get_public_profile", { p_handle: handle });
  return (data as PublicProfile) ?? null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await fetchProfile((await params).handle);
  if (!p) return { title: "Profile not found" };
  const name = p.full_name || `@${p.handle}`;
  return { title: `${name} (@${p.handle})`, description: p.tagline || p.bio || `${name} on VOID OS.`, robots: { index: true, follow: true } };
}

const hostOf = (url: string) => {
  try { return new URL(url).host.replace(/^www\./, ""); } catch { return url; }
};

export default async function PublicProfilePage({ params }: Props) {
  const [p, { user, profile }] = await Promise.all([fetchProfile((await params).handle), getUserAndProfile()]);
  if (!p) notFound();

  const name = p.full_name || `@${p.handle}`, since = new Date(p.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  const has = new Set(p.badges), badges = BADGES.filter((b) => has.has(b.id)), step = referralStanding(p.referral_count).current;
  const own = !!user && profile?.handle?.toLowerCase() === p.handle.toLowerCase();
  const links = [
    { href: p.website_url, Icon: Globe, name: p.website_url && hostOf(p.website_url) }, { href: p.x_url, Icon: XLogo, name: "X" },
    { href: p.github_url, Icon: Github, name: "GitHub" }, { href: p.youtube_url, Icon: Youtube, name: "YouTube" },
  ].filter((l) => /^https?:\/\//i.test(l.href ?? ""));
  const numbers = [
    { name: "Friends", value: p.referral_count, note: step?.name ?? "Just getting started" },
    { name: "Badges", value: badges.length, note: `of ${BADGES.length}` },
    { name: "Apps picked", value: p.apps_active, note: "for VOID OS" },
  ];

  return (
    <div className="m-narrow grid gap-4">
      <section className="m-box">
        <div className="flex flex-wrap items-center gap-5">
          <Avatar name={name} src={p.avatar_url} handle={p.handle} size={88} className="shrink-0" />
          <div className="min-w-0 flex-1 basis-56">
            <h1>{name}</h1>
            <p className="m-soft font-mono">@{p.handle}</p>
            {p.tagline && <p className="mt-1">{p.tagline}</p>}
          </div>
          {own && <Link href="/dashboard/settings#profile" className="m-btn"><Pencil aria-hidden="true" />Edit</Link>}
        </div>
        <ul className="m-soft m-small mt-4 flex flex-wrap gap-x-5 gap-y-1">
          <li>Joined in {since}</li>
          {p.location && <li className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" aria-hidden="true" />{p.location}</li>}
          {p.is_founding_backer && <li className="inline-flex items-center gap-1"><BadgeCheck className="h-4 w-4" aria-hidden="true" />Founding Backer</li>}
          {p.is_admin && <li className="inline-flex items-center gap-1"><Shield className="h-4 w-4" aria-hidden="true" />VOID OS team</li>}
        </ul>
        {p.bio && <p className="mt-4 whitespace-pre-line">{p.bio}</p>}
        {links.length > 0 && <div className="m-row mt-4">{links.map(({ href, Icon, name }) => <a key={href} href={href!} target="_blank" rel="noopener noreferrer nofollow" className="m-btn little"><Icon aria-hidden="true" />{name}</a>)}</div>}
      </section>

      <div className="m-tiles three">{numbers.map((n) => <div key={n.name} className="m-tile"><span>{n.name}</span><strong>{n.value}</strong><span>{n.note}</span></div>)}</div>

      {badges.length > 0 && (
        <section className="m-box">
          <header><h2>Badges</h2></header>
          <ul className="m-badges">{badges.map((b) => <li key={b.id}><div><i aria-hidden="true">{b.emoji}</i><span><b>{b.name}</b><small>{b.done}</small></span></div></li>)}</ul>
        </section>
      )}

      {!user && <p className="m-box">{name} is here for VOID OS: your own Life OS, for your tasks, health, faith and goals, on your own hosting. <Link href="/" className="m-link">See what it does</Link></p>}
    </div>
  );
}

function XLogo() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.5 4.7H5.6z" /></svg>;
}
