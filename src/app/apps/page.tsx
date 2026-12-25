import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronLeft } from "lucide-react";
import { MarketingHeader } from "@/components/MarketingHeader";
import { MarketingFooter } from "@/components/MarketingFooter";
import { AppIcon } from "@/components/AppIcon";
import { Showcase, type ShownApp } from "@/components/Showcase";
import { WaitlistForm } from "@/components/Waitlist";
import { FIRST_LAUNCH, tierPrice } from "@/lib/campaign";
import { DEMOS } from "@/lib/demos";
import { PACKAGES, ROADMAP_STAGES } from "@/lib/marketingCatalog";
import { siteConfig } from "@/lib/site";
import "../home.css";

const description = "Watch every VOID OS app at work: short recordings of Daily Ops, Battle Board, Brain Dump, Gideon and more, grouped by Kickstarter package. AI is optional.";
export const metadata: Metadata = {
  title: "Apps & Features", description,
  alternates: { canonical: "/apps" },
  openGraph: { title: "See every VOID OS app in action", description, url: "/apps", images: [siteConfig.ogImage] },
};
const SAY = {
  builder: { title: "the first release", when: `Goal: ${FIRST_LAUNCH}, if funded`, text: "The dashboard, Brain Dump and Gideon come with every software package. Then there are five apps and a bonus exercise library. Early Bird is the same software at a lower price, for 10 backers.", price: [tierPrice("Early Bird"), tierPrice("Builder")], jump: "First release" },
  full: { title: "seven more apps", when: ROADMAP_STAGES[0].title, text: "Everything in Builder, plus food, workouts, goals, a journal and sermons. They come out a few at a time, once each one is tested.", price: [tierPrice("Full")], jump: "7 more apps" },
  complete: { title: "all 20 apps", when: ROADMAP_STAGES[1].title, text: "Everything in Full, plus these eight. Premium has the same apps, and is planned to get each one early.", price: [tierPrice("Complete"), tierPrice("Premium")], jump: "8 more apps" },
} as const;

export default function AppDirectoryPage() {
  return (
    <div className="site home min-h-screen flex flex-col">
      <div className="home-sky" aria-hidden="true"><i /><i /></div>
      <MarketingHeader />
      <main id="main-content" className="flex-1 w-full">
        <div className="max-w-[1240px] mx-auto px-5 pt-10">
          <Link href="/" className="inline-flex min-h-[44px] items-center gap-1 text-purple-300 text-sm hover:text-white"><ChevronLeft className="w-4 h-4" aria-hidden="true" />Overview</Link>
          <h1 className="mt-2 text-4xl sm:text-6xl font-black tracking-tight text-white leading-[1.05]">See every app <span>in action.</span></h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-zinc-300">These are real recordings of our test build, with sample data. Every app is still being tested, so things can change before release. They all work without AI; “AI optional” means an app can do more with your own AI key.</p>
          <nav aria-label="Kickstarter packages" className="grid grid-cols-3 sm:flex gap-2 mt-6">{PACKAGES.map((p) => <a key={p.id} href={"#" + p.id} className="rounded-xl border border-zinc-700 bg-void-card/70 text-white px-3 sm:px-4 py-2 min-h-[46px] sm:flex items-center gap-2 font-bold hover:border-purple-500">{p.name}<span className="block text-sm sm:text-base font-medium text-zinc-400">{SAY[p.id].jump}</span></a>)}</nav>
        </div>
        {PACKAGES.map((p) => {
          const say = SAY[p.id];
          const apps: ShownApp[] = p.features.map((f) => ({ slug: f.slug, name: f.name, label: f.label, ai: f.ai, demo: DEMOS[f.slug], icon: <AppIcon slug={f.slug} pillar={f.pillar} /> }));
          return (
            <Showcase key={p.id} id={p.id} apps={apps}>
              <p className="show-when"><i className={p.first ? "" : "later"}>{p.first ? "First release" : "Later"}</i>{say.when}</p>
              <h2>{p.name}: <span>{say.title}</span></h2>
              <p className="show-lead">{say.text}</p>
              <p className="show-price">{say.price.map((t) => <b key={t}>{t}</b>)}</p>
            </Showcase>
          );
        })}
        <section className="max-w-[1240px] mx-auto px-5 pb-16"><div className="rounded-3xl border border-purple-500/30 bg-purple-950/20 p-7 sm:p-10">
          <h2>Want these apps? <span>Join the waitlist.</span></h2>
          <p className="mt-4 mb-6 text-zinc-300 max-w-2xl leading-relaxed">VOID OS is coming to Kickstarter, and we&apos;ll email you when it opens. You buy it once, install it on your own hosting and get two years of updates. Dates are goals, not promises.</p>
          <div className="max-w-xl"><WaitlistForm /></div>
          <Link href="/kickstarter#reward-tiers" className="mt-3 inline-flex min-h-[44px] items-center gap-2 font-bold text-purple-300 hover:text-white">Compare the tiers <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div></section>
      </main>
      <MarketingFooter />
    </div>
  );
}
