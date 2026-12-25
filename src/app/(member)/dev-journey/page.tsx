import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronDown, Lock } from "lucide-react";
import { getUserAndProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { renderMarkdown } from "@/lib/markdown";
import { youtubePlayer } from "@/lib/youtube";
import { LocalTime } from "@/components/member/LocalTime";
import { PassMeter } from "@/components/member/PassMeter";
import type { DevlogEntry } from "@/lib/supabase/client";

export const metadata: Metadata = {
  title: "Dev Journey",
  description: "Videos and notes from the making of VOID OS, for members.",
  alternates: { canonical: "/dev-journey" },
  openGraph: { title: "VOID OS Dev Journey", description: "Videos and notes from the making of VOID OS, for members.", url: "/dev-journey", type: "website" },
};

// A Dev Pass opens every entry. Without one, a member sees the entries that Dave published for everyone.
export default async function DevJourneyPage() {
  const { user, profile } = await getUserAndProfile(), pass = !!profile && (profile.has_dev_pass || profile.role === "admin");
  if (!user) redirect("/login?next=/dev-journey");
  const supabase = await createClient();
  const { data } = await supabase.from("devlogs").select("id, title, content_md, youtube_url, is_locked, created_at").order("created_at", { ascending: false });
  // Nothing but the title and the date of a locked entry leaves the server.
  const logs = ((data as DevlogEntry[]) ?? []).map((log) => (pass || !log.is_locked ? { ...log, open: true } : { id: log.id, title: log.title, created_at: log.created_at, open: false, youtube_url: "", content_md: "" }));
  const newest = logs.find((l) => l.open)?.id;

  return (
    <div className="m-narrow">
      <div className="m-top">
        <div>
          <h1>Dev Journey</h1>
          <p>Dave&apos;s videos and notes about building VOID OS: what works, what broke and what comes next.</p>
        </div>
      </div>
      {!pass && <PassMeter what="open every entry" />}
      {logs.length === 0 && <p className="m-empty">No entries yet. When there is one, you see it here and behind the bell.</p>}
      <div className="grid gap-3">
        {logs.map((log) => {
          const player = youtubePlayer(log.youtube_url);
          return log.open ? (
            <details key={log.id} className="m-log" open={log.id === newest}>
              <summary><h2>{log.title}<small><LocalTime at={log.created_at} /></small></h2><ChevronDown aria-hidden="true" /></summary>
              <div className="inside">
                {/* Only loaded once the entry is open. */}
                {player && <iframe src={player} title={log.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />}
                <div className="m-words" dangerouslySetInnerHTML={{ __html: renderMarkdown(log.content_md ?? "") }} />
              </div>
            </details>
          ) : (
            <article key={log.id} className="m-log"><div className="shut"><h2>{log.title}<small><LocalTime at={log.created_at} /> · opens with a Dev Pass</small></h2><Lock aria-hidden="true" /></div></article>
          );
        })}
      </div>
      {pass && logs.length > 0 && <p className="m-soft m-small mt-5">Thoughts about an entry? <Link href="/community-chat" className="m-link">Tell Dave in the chat</Link></p>}
    </div>
  );
}
