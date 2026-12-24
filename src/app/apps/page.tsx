import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronLeft } from "lucide-react";
import { MarketingHeader } from "@/components/MarketingHeader";
import { MarketingFooter } from "@/components/MarketingFooter";
import { ProductScreenshot } from "@/components/ProductScreenshot";
import { PRODUCT_FEATURES, PRODUCT_STATUS_ORDER, ROADMAP_STAGES, type ProductFeature } from "@/lib/marketingCatalog";
export const metadata: Metadata = {
  title: "Apps & Features",
  description: "Explore VOID OS apps including Daily Ops, Battle Board, Brain Dump, Gideon and more. See first-release features, AI requirements and the roadmap.",
  alternates: { canonical: "/apps" },
  openGraph: { title: "VOID OS Apps & Features", description: "Explore the modular tools behind a gamified, self-hosted Life OS.", url: "/apps" },
};
const intros = {
  "Core feature": "The connected dashboard and capture tools at the heart of VOID OS.",
  "First release planned": "Early Bird and Builder: five apps plus the bonus exercise database, targeting the end of February 2027 if Kickstarter is successfully funded and testing passes. There is no public download yet; dates are not guaranteed.",
  "Expected in 2027": "Later apps are planned throughout 2027, aiming for one or two apps per month, released only as they pass testing. The cadence is not guaranteed. Timing, scope and AI requirements may change before delivery; dates are not guaranteed.",
} as const;
const grid = "grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4";
function AppCard({ feature, level: Title = "h3" }: { feature: ProductFeature; level?: "h3" | "h4" }) {
  return (
    <article className="rounded-2xl p-4 bg-void-card/60 border border-zinc-800 flex flex-col hover:border-purple-500/40">
      <ProductScreenshot feature={feature} card/>
      <div className="flex flex-wrap items-center gap-1.5 mt-4 text-[10px] font-mono"><span className="rounded-full border border-zinc-700 text-zinc-300 px-2 py-1">{feature.pillar}</span><span className={"rounded-full px-2 py-1 border " + (feature.ai === "No AI required" ? "text-emerald-300 border-emerald-500/30 bg-emerald-950/30" : feature.ai === "AI optional" ? "text-purple-300 border-purple-500/30 bg-purple-950/30" : "text-amber-300 border-amber-500/30 bg-amber-950/30")}>{feature.ai}</span>{feature.status === "Expected in 2027" && <span className="rounded-full border border-cyan-500/30 bg-cyan-950/30 text-void-cyan px-2 py-1">{feature.status}</span>}</div>
      <Title className="text-xl font-bold text-white mt-3">{feature.name}</Title><p className="text-zinc-400 mt-2 text-sm leading-relaxed flex-1">{feature.description}</p><Link href={"/apps/" + feature.slug} className="mt-4 min-h-[44px] inline-flex items-center gap-2 text-sm font-bold text-purple-300 hover:text-white" aria-label={"Explore " + feature.name}>Explore feature <ArrowRight className="w-4 h-4" aria-hidden="true"/></Link>
    </article>
  );
}
export default function AppDirectoryPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <MarketingHeader />
      <main id="main-content" className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-12">
        <Link href="/" className="inline-flex items-center gap-1 text-purple-300 text-sm hover:text-white"><ChevronLeft className="w-4 h-4"/>Overview</Link>
        <div className="mt-4 max-w-3xl"><p className="text-void-cyan font-mono text-xs font-bold uppercase tracking-widest">Build your own Life OS</p><h1 className="text-4xl sm:text-5xl font-black text-white mt-3">Apps &amp; features</h1><p className="text-zinc-300 text-base leading-relaxed mt-4">Choose the tools that suit your life. Discover what each one does, how it connects to your daily workflow and whether it needs AI.</p>
          <div className="flex flex-wrap gap-2 mt-5 text-xs text-zinc-300"><span className="rounded-full border border-emerald-500/35 bg-emerald-950/30 px-3 py-1.5">No AI required = core workflow does not need a model</span><span className="rounded-full border border-purple-500/35 bg-purple-950/30 px-3 py-1.5">AI optional = more capabilities with your own key</span><span className="rounded-full border border-amber-500/35 bg-amber-950/30 px-3 py-1.5">AI feature planned = subject to development</span></div>
        </div>
        <nav aria-label="Directory sections" className="flex flex-wrap gap-2 mt-8">{PRODUCT_STATUS_ORDER.map((status, i) => <a key={status} className="rounded-xl border border-zinc-700 bg-void-card/70 text-zinc-200 px-4 py-2 min-h-[44px] flex items-center text-sm font-bold hover:border-purple-500/60" href={"#section-" + i}>{status}</a>)}</nav>
        {PRODUCT_STATUS_ORDER.map((status, i) => (
          <section id={"section-" + i} key={status} className="mt-12 scroll-mt-32">
            <div className="max-w-3xl"><h2 className="text-2xl font-black text-white">{status === "Core feature" ? "The foundation" : status === "First release planned" ? "First-version target if funded: end of February 2027" : "Expected in 2027"}</h2><p className="text-sm text-zinc-400 leading-relaxed mt-2">{intros[status]}</p></div>
            {status === "Expected in 2027" ? ROADMAP_STAGES.map((stage) => (
              <div key={stage.title} className="mt-8"><h3 className="text-xl font-bold text-white">{stage.title}</h3><p className="text-sm text-zinc-400 mt-1">{stage.note}</p>
                <div className={grid + " mt-4"}>{stage.features.map((feature) => <AppCard key={feature.slug} feature={feature} level="h4"/>)}</div>
              </div>
            )) : <div className={grid + " mt-6"}>
              {PRODUCT_FEATURES.filter((feature) => feature.status === status).map((feature) => <AppCard key={feature.slug} feature={feature}/>)}
            </div>}
          </section>
        ))}
        <div className="mt-14 text-center border border-purple-500/30 bg-purple-950/20 rounded-2xl p-7"><h2 className="text-2xl font-black text-white">Follow the first release.</h2><p className="text-sm text-zinc-300 mt-3">See what&apos;s planned for Kickstarter, how self-hosting works and how to join the launch list.</p><Link href="/kickstarter" className="inline-flex items-center gap-2 mt-5 px-5 py-3 rounded-xl bg-gradient-to-r from-void-purple to-indigo-600 text-white font-bold text-sm min-h-[44px]">Explore Kickstarter <ArrowRight className="w-4 h-4" aria-hidden="true"/></Link></div>
      </main>
      <MarketingFooter/>
    </div>
  );
}

