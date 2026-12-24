import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getUserAndProfile } from "@/lib/auth";
import { getActiveAppIds, getAppSettings } from "@/lib/userApps";
import { LIFE_AREAS, appName, appsInArea } from "@/lib/appCatalog";
import { activateApp, deactivateApp, renameApp } from "./actions";

export const metadata = { title: "App Store" };

const FILTERS = [
  { id: "all", label: "All" },
  { id: "installed", label: "Installed" },
] as const;

// Keeps the other choice when one of them changes.
function storeHref(filter: string, area?: string): string {
  const q = new URLSearchParams();
  if (filter !== "all") q.set("filter", filter);
  if (area) q.set("area", area);
  const s = q.toString();
  return s ? `/dashboard/store?${s}` : "/dashboard/store";
}

const chip = (on: boolean) =>
  `px-4 py-2 rounded-xl border text-xs font-mono font-bold transition-colors ${
    on ? "themed-accent-bg border-transparent" : "themed-muted themed-border themed-hover hover:opacity-80"
  }`;

export default async function StorePage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; area?: string }>;
}) {
  const { filter: raw, area: rawArea } = await searchParams;
  const filter = FILTERS.some((f) => f.id === raw) ? raw! : "all";
  const area = LIFE_AREAS.find((a) => a.id === rawArea);

  const supabase = await createClient();
  const { user } = await getUserAndProfile();
  const [active, settings] = await Promise.all([
    getActiveAppIds(supabase, user!.id),
    getAppSettings(supabase, user!.id),
  ]);
  const names = settings.app_names ?? {};

  const visible = appsInArea(area?.id).filter((a) => (filter === "installed" ? active.has(a.id) : true));

  return (
    <div>
      <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs themed-accent hover:opacity-80 mb-6">
        <ArrowLeft className="w-4 h-4" /> Dashboard
      </Link>

      <p className="font-mono themed-accent text-xs tracking-[0.2em] uppercase mb-3">
        <span className="themed-accent-2">//</span> App Store
      </p>
      <h1 className="text-3xl sm:text-4xl font-black themed-text tracking-tight mb-2">Build your VOID.</h1>
      <p className="themed-muted mb-8 max-w-2xl text-sm">
        Install the modular apps you want. Every app lands on your dashboard — and you can rename any of them to your liking.
      </p>

      {/* Filters */}
      <nav aria-label="Show" className="flex flex-wrap gap-2 mb-3">
        {FILTERS.map((f) => (
          <Link
            key={f.id}
            href={storeHref(f.id, area?.id)}
            aria-current={filter === f.id ? "true" : undefined}
            className={chip(filter === f.id)}
          >
            {f.label}
          </Link>
        ))}
      </nav>
      <nav aria-label="Life area" className="flex flex-wrap gap-2 mb-8">
        {[{ id: undefined, label: "Every area" }, ...LIFE_AREAS].map((a) => (
          <Link
            key={a.label}
            href={storeHref(filter, a.id)}
            aria-current={area?.id === a.id ? "true" : undefined}
            className={chip(area?.id === a.id)}
          >
            {a.label}
          </Link>
        ))}
      </nav>

      {visible.length === 0 ? (
        <p className="text-sm themed-muted border border-dashed themed-border rounded-2xl p-8 text-center">
          {area ? `Nothing installed for ${area.label} yet.` : "Nothing installed yet."} <Link href={storeHref("all", area?.id)} className="themed-accent hover:opacity-80">Browse all →</Link>
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visible.map((app) => {
            const installed = active.has(app.id);
            const display = appName(app.id, names);
            return (
              <div key={app.id} className="themed-card border themed-border rounded-2xl p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl border themed-accent-border flex items-center justify-center font-mono themed-accent font-bold text-sm">
                    {app.abbr}
                  </div>
                  <span
                    className={`font-mono text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full border ${
                      installed ? "text-emerald-300 border-emerald-500/40" : "themed-muted themed-border"
                    }`}
                  >
                    {installed ? "Installed" : "Coming soon"}
                  </span>
                </div>

                <div>
                  <h3 className="themed-text font-bold">{display}</h3>
                  <p className="themed-muted text-xs mt-1 leading-relaxed">{app.description}</p>
                  <p className="themed-muted font-mono text-[10px] mt-2">
                    {app.areas.map((id) => LIFE_AREAS.find((a) => a.id === id)!.label).join(" · ")}
                  </p>
                </div>

                <div className="mt-auto space-y-2">
                  {installed ? (
                    <form action={deactivateApp}>
                      <input type="hidden" name="app_id" value={app.id} />
                      <button className="w-full py-2 rounded-xl border themed-border hover:border-red-500/50 themed-muted hover:text-red-400 text-xs font-bold transition-colors">
                        Remove
                      </button>
                    </form>
                  ) : (
                    <form action={activateApp}>
                      <input type="hidden" name="app_id" value={app.id} />
                      <button className="w-full py-2 rounded-xl themed-accent-bg text-xs font-bold transition-all">
                        Install
                      </button>
                    </form>
                  )}

                  {installed && (
                    <form action={renameApp} className="flex items-center gap-1.5">
                      <input type="hidden" name="app_id" value={app.id} />
                      <input
                        name="name"
                        defaultValue={names[app.id] ?? ""}
                        placeholder={`Rename (default: ${app.name})`}
                        maxLength={40}
                        className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg themed-surface border themed-border text-[11px] themed-text focus:outline-none focus:border-void-purple"
                      />
                      <button className="px-2.5 py-1.5 rounded-lg border themed-border themed-hover text-[10px] font-mono font-bold themed-text hover:opacity-80">
                        Save
                      </button>
                    </form>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
