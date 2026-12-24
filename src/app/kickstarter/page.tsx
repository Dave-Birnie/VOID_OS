import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, ChevronLeft, Database, Download, KeyRound, Rocket, ShieldCheck, Upload } from "lucide-react";
import { MarketingHeader } from "@/components/MarketingHeader";
import { MarketingFooter } from "@/components/MarketingFooter";
import { Waitlist } from "@/components/Waitlist";
import { BetaInterestCallout } from "@/components/BetaInterestCallout";
import { CAMPAIGN_TIERS, CAMPAIGN_FAQ, kickstarterUrl } from "@/lib/campaign";
import { REFERRAL_TIERS } from "@/lib/referralTiers";
export const metadata: Metadata = {
  title: "Kickstarter Prelaunch", description: "Get ready for the self-hosted VOID OS Kickstarter: planned reward tiers, one-time software purchase, two years of updates, optional AI, and the launch waitlist.",
  alternates: { canonical: "/kickstarter" }, openGraph: { title: "VOID OS Kickstarter Prelaunch", description: "Install a Life OS you own. See how the proposed campaign works and join the free waitlist.", url: "/kickstarter" },
};
const steps = [
  { Icon: Download, n: "01", title: "Get the package", copy: "Receive the ZIP when your software reward is available." },
  { Icon: Upload, n: "02", title: "Upload to your host", copy: "Upload and extract the package to compatible web hosting." },
  { Icon: Database, n: "03", title: "Connect the database", copy: "Create an empty MySQL database and follow the setup wizard." },
  { Icon: KeyRound, n: "04", title: "Choose your AI", copy: "Use basic workflows without AI; add your own supported provider key if desired." },
];
export default function KickstarterPage() {
  const campaign = kickstarterUrl();
  const faq = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: CAMPAIGN_FAQ.map(({question, answer}) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) };
  return (
    <div className="min-h-screen flex flex-col">
      <MarketingHeader/>
      <main id="main-content" className="flex-1 w-full">
        <section className="max-w-6xl mx-auto px-4 md:px-6 py-12">
          <Link href="/" className="inline-flex gap-1 items-center text-purple-300 hover:text-white text-sm"><ChevronLeft className="w-4 h-4" aria-hidden="true"/>Overview</Link>
          <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-7 mt-5 items-center">
            <div><span className="inline-flex items-center gap-2 rounded-full border border-void-cyan/35 bg-cyan-950/30 text-void-cyan px-3 py-1.5 text-xs font-mono font-bold uppercase tracking-wide"><Rocket className="w-4 h-4" aria-hidden="true"/>Kickstarter prelaunch</span><h1 className="mt-5 text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight">A Life OS <span className="bg-clip-text text-transparent bg-gradient-to-r from-void-purple to-void-cyan">you install and own.</span></h1><p className="mt-4 text-lg text-zinc-300 leading-relaxed">Help bring a self-hosted, gamified Life OS to life. One-time software rewards are planned, with no mandatory monthly VOID OS software subscription.</p><p className="mt-3 text-sm text-zinc-400">Pricing and release date are subject to the final campaign. Joining the waitlist is free.</p>
              <div className="mt-6 flex flex-col sm:flex-row gap-3"><a href="#waitlist" className="inline-flex gap-2 justify-center items-center rounded-xl bg-gradient-to-r from-void-purple to-indigo-600 px-5 py-3 min-h-[46px] text-sm text-white font-bold">Join the waitlist <ArrowRight className="w-4 h-4" aria-hidden="true"/></a>{campaign ? <a href={campaign} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center px-5 py-3 min-h-[46px] border border-zinc-700 rounded-xl text-sm font-bold text-zinc-200 hover:border-purple-500/70">Visit Kickstarter</a> : <a href="#reward-tiers" className="inline-flex items-center justify-center px-5 py-3 min-h-[46px] border border-zinc-700 rounded-xl text-sm font-bold text-zinc-200 hover:border-purple-500/70">View proposed rewards</a>}</div>
            </div>
            <div className="rounded-2xl border border-purple-500/35 bg-void-card/70 p-6 sm:p-8"><ShieldCheck className="w-8 h-8 text-void-cyan" aria-hidden="true"/><h2 className="mt-4 text-xl text-white font-black">What you own</h2><ul className="mt-5 space-y-5 text-sm text-zinc-300">
              <li className="flex items-start gap-3"><Check className="w-5 h-5 text-void-cyan shrink-0" aria-hidden="true"/><span><strong className="block text-white">Keep the version you receive.</strong> Continue to use your delivered software without an ongoing VOID OS software subscription.</span></li>
              <li className="flex items-start gap-3"><Check className="w-5 h-5 text-void-cyan shrink-0" aria-hidden="true"/><span><strong className="block text-white">Two years of updates.</strong> The proposed software terms include updates for two years, then optional paid upgrades. Exact terms will be published with the official campaign.</span></li>
              <li className="flex items-start gap-3"><Check className="w-5 h-5 text-void-cyan shrink-0" aria-hidden="true"/><span><strong className="block text-white">Control your hosting.</strong> Choose compatible PHP hosting, manage your own database and opt into AI only if useful to you.</span></li></ul>
            </div>
          </div>
        </section>
        <section className="max-w-6xl mx-auto px-4 md:px-6 py-8"><h2 className="text-3xl font-black text-white">How self-hosting works.</h2><p className="text-zinc-400 text-sm mt-2">The planned first-release package is intended for compatible PHP 8.1+ and MySQL/MariaDB hosting. Final requirements will be confirmed at release.</p><div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-6">{steps.map(({Icon,n,title,copy}) => <article key={n} className="rounded-xl border border-zinc-800 bg-void-card/60 p-5"><div className="flex justify-between items-center text-void-cyan"><Icon className="w-6 h-6" aria-hidden="true"/><span className="font-mono text-xs">{n}</span></div><h3 className="text-white font-bold mt-4">{title}</h3><p className="text-xs leading-relaxed text-zinc-400 mt-2">{copy}</p></article>)}</div><p className="mt-4 text-xs text-zinc-400 leading-relaxed">You manage your own hosting, backups and security updates. Hosting and any optional third-party AI costs are separate; using an external AI provider is subject to that provider&apos;s data-handling terms.</p></section>
        <section id="reward-tiers" className="max-w-7xl mx-auto px-4 md:px-6 py-12 scroll-mt-32">
          <h2 className="text-3xl font-black text-white">Proposed campaign rewards.</h2><p className="mt-3 text-sm text-zinc-400 max-w-3xl leading-relaxed">This is the current planning preview, not a checkout. All figures, reward scope, currency and delivery dates are subject to the official Kickstarter campaign&apos;s final terms.</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">{CAMPAIGN_TIERS.map((tier) => <article key={tier.name} className={"flex flex-col rounded-2xl p-5 border bg-void-card/60 " + (tier.name === "Complete" ? "border-purple-500/60" : "border-zinc-800")}><p className="font-mono text-[10px] uppercase font-bold tracking-wider text-void-cyan">{tier.tag}</p><h3 className="text-xl font-bold text-white mt-1">{tier.name}</h3><p className="mt-4 text-3xl font-black text-white">{"$" + tier.price}</p><p className="text-xs text-zinc-400 mt-1">Proposed one-time pledge</p><p className="mt-4 text-xs leading-relaxed text-zinc-300">{tier.note}</p><ul className="mt-4 space-y-3 text-xs text-zinc-300 flex-1">{tier.features.map((item) => <li key={item} className="flex items-start gap-2"><Check className="w-4 h-4 shrink-0 text-void-cyan" aria-hidden="true"/>{item}</li>)}</ul><a href="#waitlist" className="mt-5 rounded-lg inline-flex justify-center items-center min-h-[44px] px-3 py-2 text-xs font-bold border border-zinc-700 text-zinc-200 hover:border-purple-500/60">Get launch updates</a></article>)}</div>
          <p className="mt-5 text-sm text-zinc-400">The Fan tier supports the developer content, not the software. The software tiers are planned for self-hosting. <Link href="/apps" className="text-purple-300 hover:text-white font-bold">Browse every planned app and feature</Link>.</p>
        </section>
        <section className="max-w-6xl mx-auto px-4 md:px-6 py-8"><h2 className="text-2xl font-black text-white">Founding community &amp; referrals.</h2><p className="mt-3 text-sm text-zinc-400 max-w-3xl leading-relaxed">The existing free community account has a referral ladder. These are account milestones based on successful referred signups, separate from pledges or waitlist signup.</p><div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-5">{REFERRAL_TIERS.map((tier) => <article key={tier.name} className="rounded-xl border border-zinc-800 bg-black/40 p-4"><p aria-hidden="true" className="text-2xl">{tier.emoji}</p><p className="text-void-cyan font-mono text-xs mt-2">{tier.count} successful referral{tier.count === 1 ? "" : "s"}</p><h3 className="text-base text-white font-bold mt-1">{tier.name}</h3><p className="text-xs text-zinc-400 mt-2">{tier.perk}</p></article>)}</div><Link href="/login" className="inline-flex mt-5 text-purple-300 font-bold text-sm items-center gap-2 hover:text-white">Create a free community account or sign in <ArrowRight className="w-4 h-4" aria-hidden="true"/></Link></section>
        <BetaInterestCallout/>
        <Waitlist developer/>
        <section className="max-w-4xl mx-auto px-4 md:px-6 py-10 pb-14"><h2 className="text-3xl font-black text-white mb-6">Straight answers.</h2><div className="space-y-3">{CAMPAIGN_FAQ.map(({ question, answer }) => <details key={question} className="rounded-xl border border-zinc-800 bg-void-card/50 p-4"><summary className="cursor-pointer text-white font-bold text-sm min-h-[32px]">{question}</summary><p className="text-sm leading-relaxed text-zinc-300 mt-2">{answer}</p></details>)}</div></section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq).replace(/</g, "\\u003c") }}/>
      </main>
      <MarketingFooter/>
    </div>
  );
}

