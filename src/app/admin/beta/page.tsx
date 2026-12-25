import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Person = { email: string; name: string | null; install_environment: string | null; consent_at: string };
const PLACES: Record<string, string> = { "shared-hosting": "PHP shared hosting (e.g. Hostinger)", local: "Local PHP/MySQL setup", vps: "VPS or another web host", unsure: "Not sure yet" };

/** The people who signed up to test VOID OS, from before it was decided that there are no beta testers. */
export default async function ClosedBetaList() {
  // /admin/layout enforces role; RLS is the independent database boundary.
  const { data, error } = await (await createClient()).from("void_beta_interest")
    .select("email,name,install_environment,consent_at")
    .order("consent_at", { ascending: false }).limit(200);
  const people = (data ?? []) as Person[];
  return (
    <main className="max-w-6xl mx-auto px-4 md:px-6 py-10">
      <Link href="/admin" className="text-sm font-bold text-purple-300 hover:text-white">← Admin CMS</Link>
      <h1 className="text-3xl font-black text-white mt-4">Beta list (closed)</h1>
      <p className="text-zinc-300 text-sm leading-relaxed mt-3 max-w-3xl">There are no beta testers, so nobody can sign up here any more. The people below only agreed to hear about the beta: tell them once that there isn&apos;t one, and don&apos;t add them to the Kickstarter waitlist. After that, the list can be deleted.</p>
      {error ? <div role="status" className="mt-6 rounded-xl border border-amber-500/40 bg-amber-950/30 p-4 text-sm text-amber-200">The list can&apos;t be read right now.</div> : (
        <div className="mt-6 rounded-xl border border-zinc-800 overflow-x-auto bg-void-card/60">
          <p className="text-sm text-zinc-300 p-4">{people.length === 0 ? "Nobody is on this list." : people.length === 200 ? "The 200 newest." : `${people.length} ${people.length === 1 ? "person" : "people"}.`}</p>
          {people.length > 0 && (
            <table className="w-full text-left text-sm text-zinc-200">
              <thead className="bg-black/40 text-zinc-400"><tr><th scope="col" className="p-3">Name</th><th scope="col" className="p-3">Email</th><th scope="col" className="p-3">Wanted to test on</th><th scope="col" className="p-3">Signed up</th></tr></thead>
              <tbody>{people.map((p) => <tr key={p.email} className="border-t border-zinc-800"><td className="p-3">{p.name || "—"}</td><td className="p-3 whitespace-nowrap">{p.email}</td><td className="p-3">{PLACES[p.install_environment ?? ""] ?? "Not supplied"}</td><td className="p-3 whitespace-nowrap"><time dateTime={p.consent_at}>{new Date(p.consent_at).toLocaleString("en-CA", { timeZone: "UTC", timeZoneName: "short" })}</time></td></tr>)}</tbody>
            </table>
          )}
        </div>
      )}
    </main>
  );
}
