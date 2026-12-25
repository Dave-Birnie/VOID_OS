import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { LinkMaker } from "@/components/admin/LinkMaker";
import { People, type Person } from "@/components/admin/People";
import { AdminPage } from "@/components/admin/Page";
import { CARD, NotHere } from "@/components/admin/parts";
import { byChannel, channelName } from "@/lib/channels";
import { clock } from "@/lib/periods";

export const metadata: Metadata = { title: "Waitlist" };
export const dynamic = "force-dynamic";

const PART = 1000, MOST = 20_000; // The database hands out a thousand rows at a time.

/** Who joined the Kickstarter waitlist. */
export default async function WaitlistPage() {
  // /admin/layout enforces the role; the rules in the database are the independent boundary.
  const supabase = await createClient(), rows: { email: string; name: string | null; created_at: string | null; source?: string | null }[] = [];
  const { data: count } = await supabase.rpc("void_waitlist_count");
  let failed: string | undefined;
  for (let from = 0; from < MOST; from += PART) {
    const { data, error } = await supabase.from("void_waitlist").select("*").order("created_at", { ascending: false, nullsFirst: false }).order("email").range(from, from + PART - 1);
    if (error) { failed = error.code; break; }
    rows.push(...data);
    if (data.length < PART) break;
  }
  // Without the script, the database keeps the list to itself (nothing comes back), or has no dates (42703).
  const script = failed === "42703" || (!failed && !rows.length && count > 0);
  const people: Person[] = rows.map((r) => ({ email: r.email, name: r.name, joined: r.created_at && clock(new Date(r.created_at)), from: r.source ? channelName(r.source) : null }));
  const weekAgo = Date.now() - 7 * 86_400_000, lately = rows.filter((r) => r.created_at && Date.parse(r.created_at) > weekAgo).length;
  const unknown = people.filter((p) => !p.from).length, from = byChannel([], people.flatMap((p) => (p.from ? [{ name: p.from, joined: 1 }] : [])));

  return (
    <AdminPage title="Kickstarter waitlist" about="The people who want an email when the Kickstarter opens. That's all they agreed to, so please don't send them anything else.">
      {failed || script ? <NotHere script={script} /> : (
        <>
          <section className={CARD + " mt-6"}>
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-zinc-300"><span className="text-4xl font-black text-white">{rows.length.toLocaleString("en-US")}</span>{rows.length === 1 ? "person" : "people"} on the list{lately > 0 && `, ${lately.toLocaleString("en-US")} new in the last 7 days`}</p>
            {from.length > 0 && <p className="mt-3 text-sm leading-relaxed text-zinc-400">They came from: {[...from.map((f) => `${f.name} ${f.joined}`), ...(unknown ? [`not known ${unknown}`] : [])].join(", ")}.</p>}
            <LinkMaker />
          </section>
          <People people={people} />
        </>
      )}
    </AdminPage>
  );
}
