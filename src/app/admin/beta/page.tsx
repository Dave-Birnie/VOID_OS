import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { BETA_ENVIRONMENTS } from "@/lib/beta-interest";

export const dynamic = "force-dynamic";

type InterestRow = {
  email: string; name: string | null; install_environment: string | null;
  consent_version: string; consent_at: string;
};
export default async function BetaInterestAdmin() {
  // /admin/layout enforces role; RLS is the independent database boundary.
  const client = await createClient();
  const { data, error } = await client.from("void_beta_interest")
    .select("email,name,install_environment,consent_version,consent_at")
    .order("consent_at", { ascending: false }).limit(200);
  const rows = (data ?? []) as InterestRow[];
  return (
    <main className="max-w-6xl mx-auto px-4 md:px-6 py-10">
      <Link href="/admin" className="text-sm font-bold text-purple-300 hover:text-white">← Admin CMS</Link>
      <h1 className="text-3xl font-black text-white mt-4">Self-hosted beta interest</h1>
      <p className="text-zinc-400 text-sm leading-relaxed mt-3">Contact details from people who separately opted into beta testing logistics. Not the general Kickstarter waitlist; these are volunteers, not confirmed or invited testers. Review only, no messages are sent here.</p>
      {error ? <div role="status" className="mt-6 rounded-xl border border-amber-500/40 bg-amber-950/30 p-4 text-sm text-amber-200">Beta interest storage is not available. Apply the reviewed additive migration and verify admin RLS on the correct project before enabling signup.</div> : (
        <div className="mt-6 rounded-xl border border-zinc-800 overflow-x-auto bg-void-card/60">
          <p className="text-sm text-zinc-300 p-4">{rows.length === 200 ? "Showing up to 200 most recent interests." : rows.length + " beta interest record" + (rows.length === 1 ? "" : "s") + "."}</p>
          {rows.length === 0 ? <p className="px-4 pb-5 text-zinc-400 text-sm">No beta interest records yet.</p> :
            <table className="w-full text-left text-sm text-zinc-200">
              <thead className="bg-black/40 text-zinc-400"><tr><th scope="col" className="p-3">Name</th><th scope="col" className="p-3">Email</th><th scope="col" className="p-3">Test environment</th><th scope="col" className="p-3">Beta consent recorded</th></tr></thead>
              <tbody>{rows.map(row => <tr key={row.email} className="border-t border-zinc-800"><td className="p-3">{row.name || "—"}</td><td className="p-3 break-all">{row.email}</td><td className="p-3">{BETA_ENVIRONMENTS.find(e => e.value === row.install_environment)?.label || "Not supplied"}</td><td className="p-3 whitespace-nowrap"><time dateTime={row.consent_at}>{new Date(row.consent_at).toLocaleString("en-CA", { timeZone: "UTC", timeZoneName: "short" })}</time><span className="block text-xs text-zinc-500">{row.consent_version}</span></td></tr>)}</tbody>
            </table>
          }
        </div>
      )}
    </main>
  );
}

