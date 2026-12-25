import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getUserAndProfile } from "@/lib/auth";
import { getActiveAppIds, getAppSettings } from "@/lib/userApps";
import { APP_CATALOG, LIFE_AREAS, STAGES, packageFor, picks, type CatalogApp } from "@/lib/appCatalog";
import { tierPrice } from "@/lib/campaign";
import { AppIcon } from "@/components/AppIcon";
import { SendButton } from "@/components/member/SendButton";
import { activateApp, deactivateApp, renameApp } from "./actions";

export const metadata = { title: "Apps" };

// Keeps the other choice when one of them changes.
const address = (mine: boolean, area?: string) => {
  const q = new URLSearchParams({ ...(mine && { filter: "mine" }), ...(area && { area }) }).toString();
  return "/dashboard/store" + (q && "?" + q);
};

export default async function AppsPage({ searchParams }: { searchParams: Promise<{ filter?: string; area?: string }> }) {
  const asked = await searchParams, area = LIFE_AREAS.find((a) => a.id === asked.area);
  const { user } = await getUserAndProfile(), supabase = await createClient();
  const [picked, settings] = await Promise.all([getActiveAppIds(supabase, user!.id), getAppSettings(supabase, user!.id)]);
  const names = settings.app_names ?? {}, { apps: yours, gone } = picks(picked), best = packageFor(yours);
  const mine = asked.filter === "mine" || asked.filter === "installed"; // "installed" is what old links say
  // The apps whose main area it is come first.
  const shown = APP_CATALOG.filter((a) => (!mine || picked.has(a.id)) && (!area || a.areas.includes(area.id))).sort((a, b) => (area ? a.areas.indexOf(area.id) - b.areas.indexOf(area.id) : 0));

  return (
    <>
      <div className="m-top">
        <div>
          <h1>Apps</h1>
          <p>Pick the ones you&apos;re looking forward to. Every app is still being tested, so nothing runs here yet. Press a name to watch it work.</p>
        </div>
      </div>

      <nav aria-label="Which apps" className="m-chips mb-2">
        <Link href={address(false, area?.id)} className="m-chip" aria-current={!mine || undefined}>All apps</Link>
        <Link href={address(true, area?.id)} className="m-chip" aria-current={mine || undefined}>My picks ({picked.size})</Link>
      </nav>
      <nav aria-label="Life area" className="m-chips">
        {[{ id: undefined, label: "Every area" }, ...LIFE_AREAS].map((a) => <Link key={a.label} href={address(mine, a.id)} className="m-chip" aria-current={area?.id === a.id || undefined}>{a.label}</Link>)}
      </nav>
      {best && <p className="mt-4">The smallest package with everything you picked{gone.length > 0 && " from the list"}: <Link href="/kickstarter" className="m-link">{best}</Link></p>}

      {shown.length === 0 && (area || !gone.length) && <p className="m-empty mt-7">{area ? `You haven't picked an app for ${area.label} yet.` : "You haven't picked an app yet."} <Link href={address(false, area?.id)} className="m-link">See them all</Link></p>}
      {STAGES.map((s, stage) => {
        const apps = shown.filter((a) => a.stage === stage);
        return apps.length > 0 && (
          <section key={s.title} className="m-stage">
            <header><h2 className="m-h">{s.title}</h2><p>{s.goal} · in {tierPrice(s.tier)} and up</p></header>
            <div className="m-shelf">{apps.map((a) => <App key={a.id} app={a} on={picked.has(a.id)} own={picked.has(a.id) ? names[a.id] : undefined} />)}</div>
          </section>
        );
      })}

      {gone.length > 0 && !area && (
        <section className="m-stage">
          <header><h2 className="m-h">Not on the list right now</h2><p>You picked these before. You can keep them or take them off.</p></header>
          <div className="m-shelf">
            {gone.map((g) => ({ id: g.id, name: names[g.id] || g.name })).map((g) => (
              <div key={g.id} className="m-app on">
                <span className="m-app-icon"><LayoutGrid aria-hidden="true" /></span><h3>{g.name}</h3>
                <form action={deactivateApp}><input type="hidden" name="app_id" value={g.id} /><SendButton className="m-btn little" label={`Remove ${g.name}`}>Remove</SendButton></form>
              </div>
            ))}
          </div>
        </section>
      )}
      <p className="m-soft m-small mt-7">These are goals, not final dates and prices. The Kickstarter page will have the final ones.</p>
    </>
  );
}

/** An app goes by the name someone gave it while it's one of their picks. */
function App({ app, on, own }: { app: CatalogApp; on: boolean; own?: string }) {
  const name = own || app.name;
  return (
    <article className={on ? "m-app on" : "m-app"}>
      <span className="m-app-icon"><AppIcon slug={app.slug} pillar={app.pillar} /></span>
      <div>
        <h3><Link href={`/apps/${app.slug}`}>{name}</Link></h3>
        <p>{app.label}{app.bonus && " (extra library)"}</p>
      </div>
      <form action={on ? deactivateApp : activateApp}>
        <input type="hidden" name="app_id" value={app.id} />
        <SendButton className={on ? "m-btn little" : "m-btn pick little"} label={`${on ? "Remove" : "Pick"} ${name}`}>{on ? "Remove" : "Pick"}</SendButton>
      </form>
      {on && (
        <details>
          <summary>{own ? `${app.name}, renamed` : "Give it your own name"}</summary>
          <form action={renameApp}>
            <input type="hidden" name="app_id" value={app.id} />
            <input name="name" defaultValue={own ?? ""} placeholder={app.name} maxLength={40} className="m-input" aria-label={`Your own name for ${app.name}`} />
            <SendButton className="m-btn little">Save</SendButton>
          </form>
        </details>
      )}
    </article>
  );
}
