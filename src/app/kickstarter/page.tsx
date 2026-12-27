import type { Metadata } from "next";
import Link from "next/link";
import { Check, ChevronLeft, Database, Download, KeyRound, Play, Rocket, ShieldCheck, Upload } from "lucide-react";
import { MarketingHeader } from "@/components/MarketingHeader";
import { MarketingFooter } from "@/components/MarketingFooter";
import { Waitlist, WaitlistForm } from "@/components/Waitlist";
import { Roadmap } from "@/components/home/Roadmap";
import "../home.css";
import { ALL_APPS, CAMPAIGN_FAQ, CAMPAIGN_GOAL, CAMPAIGN_TIERS, EVERY_SOFTWARE_TIER, FIRST_LAUNCH, INSTALL_WAYS, kickstarterUrl, money } from "@/lib/campaign";
export const metadata: Metadata = {
  title: "Kickstarter Waitlist", description: "VOID OS is coming to Kickstarter: a gamified Life OS you install and own. Join the free waitlist, and see the planned reward tiers, two years of updates and optional AI.",
  alternates: { canonical: "/kickstarter" }, openGraph: { title: "Join the VOID OS Kickstarter waitlist", description: "A Life OS you install and own. See how the proposed campaign works, and get an email when it opens.", url: "/kickstarter" },
};
const steps = [
  { Icon: Download, n: "01", title: "Get the package", copy: "Receive the ZIP when your software reward is available." },
  { Icon: Upload, n: "02", title: "Upload to your host", copy: "Upload and extract the package to compatible web hosting." },
  { Icon: Database, n: "03", title: "Connect the database", copy: "Create an empty MySQL database and follow the setup wizard." },
  { Icon: KeyRound, n: "04", title: "Choose your AI", copy: "Use basic workflows without AI; add your own supported provider key if desired." },
];
/** Where each tier's apps are on the Apps page. */
const WATCH: Partial<Record<(typeof CAMPAIGN_TIERS)[number]["name"], string>> = { "Early Bird": "builder", Builder: "builder", Full: "full", Complete: "complete", Premium: "complete" };
export default function KickstarterPage() {
  const campaign = kickstarterUrl();
  const faq = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: CAMPAIGN_FAQ.map(({question, answer}) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) };
  return (
    <div className="site home min-h-screen flex flex-col">
      <div className="home-sky" aria-hidden="true"><i/><i/></div>
      <MarketingHeader/>
      <main id="main-content" className="flex-1 w-full">
        <section className="max-w-6xl mx-auto px-4 md:px-6 py-12">
          <Link href="/" className="inline-flex gap-1 items-center text-purple-300 hover:text-white text-sm"><ChevronLeft className="w-4 h-4" aria-hidden="true"/>Overview</Link>
          <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-7 mt-5 items-center">
            <div><span className="inline-flex items-center gap-2 rounded-full border border-void-cyan/35 bg-cyan-950/30 text-void-cyan px-3 py-1.5 text-xs font-mono font-bold uppercase tracking-wide"><Rocket className="w-4 h-4" aria-hidden="true"/>Coming to Kickstarter</span><h1 className="mt-5 text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight">A Life OS <span className="bg-clip-text text-transparent bg-gradient-to-r from-void-purple to-void-cyan">you install and own.</span></h1><p className="mt-4 text-lg text-zinc-300 leading-relaxed">Help bring a self-hosted, gamified Life OS to life. Buy it once and get two years of updates. There are no monthly or hosted plans, and AI is optional.</p>
              <div className="mt-6 max-w-xl"><p className="mb-3 text-base text-zinc-300"><b className="text-white">Want in?</b> Join the waitlist and we&apos;ll email you when it opens.</p><WaitlistForm/></div>
              <p className="mt-6 text-base text-zinc-300"><b className="text-void-cyan">If funded, version one is planned for the {FIRST_LAUNCH}.</b> New apps follow every few weeks. The goal is all 20 by the {ALL_APPS}.</p><p className="mt-3 text-base text-zinc-300"><b className="text-white">Campaign goal: {money(CAMPAIGN_GOAL)}.</b></p>
              <div className="mt-2 flex flex-wrap gap-x-6 text-sm font-bold text-purple-300"><a href="#reward-tiers" className="inline-flex items-center min-h-[44px] hover:text-white">See the rewards</a>{campaign && <a href={campaign} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-[44px] hover:text-white">Visit Kickstarter</a>}</div>
            </div>
            <div className="rounded-2xl border border-purple-500/35 bg-void-card/70 p-6 sm:p-8"><ShieldCheck className="w-8 h-8 text-void-cyan" aria-hidden="true"/><h2 className="small mt-4 text-xl text-white font-black">What you own</h2><ul className="mt-5 space-y-5 text-sm text-zinc-300">
              <li className="flex items-start gap-3"><Check className="w-5 h-5 text-void-cyan shrink-0" aria-hidden="true"/><span><strong className="block text-white">Keep the version you receive.</strong> Continue to use your delivered software without an ongoing VOID OS software subscription.</span></li>
              <li className="flex items-start gap-3"><Check className="w-5 h-5 text-void-cyan shrink-0" aria-hidden="true"/><span><strong className="block text-white">Two years of updates.</strong> The proposed software terms include updates for two years, then optional paid upgrades. Exact terms will be published with the official campaign.</span></li>
              <li className="flex items-start gap-3"><Check className="w-5 h-5 text-void-cyan shrink-0" aria-hidden="true"/><span><strong className="block text-white">Control your hosting.</strong> Choose {INSTALL_WAYS}. Manage your own database, and opt into AI only if useful to you.</span></li></ul>
            </div>
          </div>
        </section>
        <section id="reward-tiers" className="max-w-7xl mx-auto px-4 md:px-6 py-12 scroll-mt-32">
          <h2 className="text-3xl font-black text-white">Proposed campaign rewards.</h2><p className="mt-3 text-sm text-zinc-400 max-w-3xl leading-relaxed">This is the current planning preview, not a checkout. Prices are in Canadian dollars. All figures, reward scope and delivery dates are subject to the official Kickstarter campaign&apos;s final terms.</p>
          <div className="mt-6 rounded-2xl border border-void-cyan/35 bg-void-card/60 p-5"><h3 className="text-base font-bold text-white">In every software tier, Early Bird to Premium</h3><ul className="mt-3 grid sm:grid-cols-2 gap-x-8 gap-y-2.5 text-sm text-zinc-300">{EVERY_SOFTWARE_TIER.map((item) => <li key={item} className="flex items-start gap-2"><Check className="w-5 h-5 shrink-0 text-void-cyan" aria-hidden="true"/>{item}</li>)}</ul></div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">{CAMPAIGN_TIERS.map((tier) => <article key={tier.name} className={"flex flex-col rounded-2xl p-5 border bg-void-card/60 " + (tier.name === "Complete" ? "border-purple-500/60" : "border-zinc-800")}><p className="font-mono text-[10px] uppercase font-bold tracking-wider text-void-cyan">{tier.tag}</p><h3 className="text-xl font-bold text-white mt-1">{tier.name}</h3><p className="mt-4 text-3xl font-black text-white">{money(tier.price)}</p><p className="text-xs text-zinc-400 mt-1">Proposed one-time pledge</p><p className="mt-3 text-base font-bold leading-snug text-white">{tier.gets}</p>{tier.when && <p className="mt-1 text-sm font-bold text-void-cyan">{tier.when}</p>}<p className="mt-4 text-xs leading-relaxed text-zinc-300">{tier.note}</p><ul className="mt-4 space-y-3 text-xs text-zinc-300 flex-1">{tier.features.map((item) => <li key={item} className="flex items-start gap-2"><Check className="w-4 h-4 shrink-0 text-void-cyan" aria-hidden="true"/>{item}</li>)}</ul>{WATCH[tier.name] && <Link href={"/apps#" + WATCH[tier.name]} className="mt-4 inline-flex items-center gap-2 min-h-[44px] text-sm font-bold text-purple-300 hover:text-white" aria-label={"Watch the " + tier.name + " apps in action"}><Play className="w-4 h-4" aria-hidden="true"/>Watch these apps in action</Link>}<a href="#waitlist" className="mt-3 rounded-lg inline-flex justify-center items-center min-h-[44px] px-3 py-2 text-xs font-bold border border-zinc-700 text-zinc-200 hover:border-purple-500/60">Join the waitlist</a></article>)}</div>
          <p className="mt-5 text-sm text-zinc-400">The Fan tier supports the project and has no software. Every other tier is software you install yourself, and includes the Fan benefits. <Link href="/apps" className="text-purple-300 hover:text-white font-bold">See every app in action</Link>.</p>
        </section>
        <Roadmap link={false}/>
        <section className="max-w-6xl mx-auto px-4 md:px-6 py-8"><h2 className="text-3xl font-black text-white">How self-hosting works.</h2><p className="text-zinc-400 text-sm mt-2">There are two planned ways to install it: {INSTALL_WAYS}. These are the steps on hosting, which needs PHP 8.1+ and MySQL or MariaDB. Final requirements will be confirmed at release.</p><div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-6">{steps.map(({Icon,n,title,copy}) => <article key={n} className="rounded-xl border border-zinc-800 bg-void-card/60 p-5"><div className="flex justify-between items-center text-void-cyan"><Icon className="w-6 h-6" aria-hidden="true"/><span className="font-mono text-xs">{n}</span></div><h3 className="text-white font-bold mt-4">{title}</h3><p className="text-xs leading-relaxed text-zinc-400 mt-2">{copy}</p></article>)}</div><p className="mt-4 text-xs text-zinc-400 leading-relaxed">You manage your own hosting, backups and security updates. Hosting and any optional third-party AI costs are separate; using an external AI provider is subject to that provider&apos;s data-handling terms.</p></section>
        <Waitlist/>
        <section className="max-w-4xl mx-auto px-4 md:px-6 py-10 pb-14"><h2 className="text-3xl font-black text-white mb-6">Straight answers.</h2><div className="space-y-3">{CAMPAIGN_FAQ.map(({ question, answer }) => <details key={question} className="rounded-xl border border-zinc-800 bg-void-card/50 p-4"><summary className="cursor-pointer text-white font-bold text-sm min-h-[32px]">{question}</summary><p className="text-sm leading-relaxed text-zinc-300 mt-2">{answer}</p></details>)}</div></section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq).replace(/</g, "\\u003c") }}/>
      </main>
      <MarketingFooter/>
    </div>
  );
}

