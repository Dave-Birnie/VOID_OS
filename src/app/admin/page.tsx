import Link from "next/link";
import { AdminPage } from "@/components/admin/Page";
import { placesWith } from "@/components/admin/places";
import { countOf, menuNumbers } from "@/lib/admin-menu";

export const dynamic = "force-dynamic";

/** Every admin page on a card, with how much is in it. */
export default async function AdminHome() {
  const [menu, posts, devlogs, shoutouts, transcripts] = await Promise.all([menuNumbers(), countOf("blog_posts"), countOf("devlogs"), countOf("shoutouts"), countOf("chat_transcripts")]);

  return (
    <AdminPage title="Overview" about="Everything that runs the site, one place per job.">
      {placesWith({ ...menu, posts, devlogs, shoutouts, transcripts }).map(({ group, places }) => (
        <section key={group} aria-labelledby={"cards-" + group} className="mt-7">
          <h2 id={"cards-" + group} className="text-xs font-bold uppercase tracking-widest text-zinc-400">{group}</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {places.map(({ href, name, about, Icon, figure, says, todo }) => (
              <li key={href}>
                <Link href={href} className={"flex h-full items-start gap-3.5 rounded-2xl border bg-void-panel p-4 transition-colors hover:border-void-purple " + (todo && figure ? "border-pink-500/60" : "border-zinc-800")}>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple-500/25 bg-purple-500/15 text-purple-300"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                  <span className="min-w-0 flex-1"><span className="block text-sm font-bold text-white">{name}</span><span className="mt-1 block text-xs leading-relaxed text-zinc-400">{about}</span></span>
                  {figure !== null && <span className="shrink-0 text-right"><span className="block text-xl font-black leading-tight text-white">{figure.toLocaleString("en-US")}</span><span className="block text-[11px] text-zinc-400">{says}</span></span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </AdminPage>
  );
}
