import Link from "next/link";
import { getUserAndProfile } from "@/lib/auth";
import { getLook } from "@/lib/userApps";
import { TEXT_SIZE } from "@/lib/theme";
import { createClient } from "@/lib/supabase/server";
import { ThemeSync } from "@/components/ThemeSync";
import { Foot } from "@/components/member/Foot";
import { MemberShell } from "@/components/member/MemberShell";
import { Logo } from "@/components/member/pictures";
import type { NewsItem } from "@/components/member/News";
import "@/components/member/member.css";

// Made for each visit, so its scripts can carry the code the strict browser rules ask for (src/proxy.ts).
export const dynamic = "force-dynamic";

/**
 * The frame around every page for people with an account. The leaderboard and the profile pages are open to everyone:
 * a visitor gets a bar with the way to the site and to an account instead of the menu.
 */
export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await getUserAndProfile();
  if (!user)
    return (
      <div className="m">
        <header className="m-guest">
          <Link href="/" className="m-brand" aria-label="VOID OS, home"><Logo /><span>VOID OS</span></Link>
          <Link href="/login" className="m-btn main little">Join or sign in</Link>
        </header>
        <main id="main-content" className="m-main">{children}</main>
        <Foot />
      </div>
    );

  const supabase = await createClient();
  const [look, { data: news }] = await Promise.all([
    getLook(user.id),
    supabase.from("notifications").select("id, title, body, link, read, created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(30),
  ]);
  const admin = profile?.role === "admin";

  return (
    <>
      <style>{`:root{font-size:${TEXT_SIZE[look.font_size]}}`}</style>
      <ThemeSync theme={look.theme} />
      <MemberShell person={{ name: profile?.full_name || user.email || "Member", handle: profile?.handle ?? null, avatar: profile?.avatar_url ?? null, admin, pass: admin || !!profile?.has_dev_pass }} news={(news as NewsItem[]) ?? []}>
        {children}
      </MemberShell>
    </>
  );
}
