import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ChevronLeft, FlaskConical } from "lucide-react";
import { MarketingHeader } from "@/components/MarketingHeader";
import { MarketingFooter } from "@/components/MarketingFooter";
import { BetaInterestForm } from "@/components/BetaInterestForm";
import { betaInterestEnabled } from "@/lib/beta-interest-server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Self-hosted beta interest",
  description: "Interested in testing the self-hosted VOID OS beta? Learn what testing involves and register separate beta interest when signup is available. Product testing begins after critical fixes.",
  alternates: { canonical: "/beta" },
  openGraph: { title: "VOID OS beta testing interest", description: "Help test a self-hosted Life OS once installation and critical fixes are ready.", url: "/beta" },
};

export default async function BetaInterestPage() {
  const open = await betaInterestEnabled();
  return (
    <div className="min-h-screen flex flex-col">
      <MarketingHeader/>
      <main id="main-content" className="max-w-6xl w-full mx-auto px-4 md:px-6 py-10 flex-1">
        <Link href="/" className="inline-flex items-center gap-1.5 text-purple-300 hover:text-white text-sm"><ChevronLeft className="w-4 h-4" aria-hidden="true"/>Overview</Link>
        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-8 mt-5 items-start">
          <section>
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-void-cyan/30 bg-cyan-950/40 text-void-cyan text-xs font-mono font-bold"><FlaskConical className="w-4 h-4" aria-hidden="true"/>SELF-HOSTED BETA · IN PREPARATION</span>
            <h1 className="text-4xl sm:text-5xl font-black leading-tight text-white tracking-tight mt-5">Interested in testing the self-hosted beta?</h1>
            <p className="mt-5 text-lg leading-relaxed text-zinc-300">Before Kickstarter, we want a small group of real people to try installing VOID OS and using its everyday tools. Your perspective can help us find rough edges before release.</p>
            <p className="text-sm text-zinc-400 mt-3 leading-relaxed">We are aiming to form a group of 10 volunteer testers. No beta invitation or install package will be sent until critical fixes and installation checks are complete.</p>
            <div className="border border-zinc-800 bg-void-card/60 p-5 sm:p-6 rounded-2xl mt-7">
              <h2 className="text-xl font-bold text-white">What testing may involve</h2>
              <ul className="space-y-3 mt-4 text-sm text-zinc-300 leading-relaxed">
                {["Install a test build on compatible PHP/MySQL hosting or a suitable test environment.", "Try ordinary workflows: the dashboard, Brain Dump, Gideon, tasks and Battle Board.", "Use sample information rather than sensitive personal records, and report anything confusing or broken.", "Share feedback about setup, stability and usability. You decide whether to continue testing."].map(item => <li key={item} className="flex gap-3"><CheckCircle2 className="w-5 h-5 shrink-0 text-void-cyan" aria-hidden="true"/>{item}</li>)}
              </ul>
            </div>
            <div className="mt-6 border-l-2 border-purple-500 pl-4 text-sm text-zinc-300 leading-relaxed">The beta interest list is private, separate from the Kickstarter signup, and not a public leaderboard. This is not a purchase, pledge or enrollment guarantee.</div>
          </section>
          <BetaInterestForm open={open}/>
        </div>
      </main>
      <MarketingFooter/>
    </div>
  );
}

