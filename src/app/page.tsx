"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { SplashScreen } from "@/components/SplashScreen";
import { VisitorAiChatbot } from "@/components/VisitorAiChatbot";
import { Simulator } from "@/components/Simulator";
import { Waitlist } from "@/components/Waitlist";
import { Showcase } from "@/components/Showcase";
import { BrainDumpDemo } from "@/components/BrainDumpDemo";
import { BetaInterestCallout } from "@/components/BetaInterestCallout";
import { MarketingFooter } from "@/components/MarketingFooter";
import { useSessionProfile } from "@/lib/useSessionProfile";
import { PILLARS, getProductFeature } from "@/lib/marketingCatalog";
import { ArrowRight, BookOpen, Brain, Check, Dumbbell, LayoutDashboard, ListChecks, Lock, Rocket, Server, Sparkles, Target, Zap } from "lucide-react";

const ICONS = [ListChecks, Target, BookOpen, Brain, Dumbbell];
const COLORS = ["text-sky-300", "text-amber-300", "text-purple-300", "text-cyan-300", "text-emerald-300"];
export default function HomePage() {
  const [showSplash, setShowSplash] = useState(false);
  const { profile: user } = useSessionProfile();
  useEffect(() => {
    try { if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && !localStorage.getItem("void_os_splash_seen")) setShowSplash(true); } catch {}
  }, []);
  const dismissSplash = () => {
    try { localStorage.setItem("void_os_splash_seen", "1"); } catch {}
    setShowSplash(false);
  };
  return (
    <div className="min-h-screen flex flex-col selection:bg-void-purple selection:text-white">
      <div className="fixed inset-0 -z-10 pointer-events-none mode-wash-developer" />
      {showSplash && <SplashScreen onDismiss={dismissSplash} />}
      <Header mode="developer" user={user} />
      <main id="main-content" className="flex-1">
        <section className="max-w-7xl mx-auto px-4 md:px-6 pt-12 md:pt-20 pb-12">
          <div className="grid lg:grid-cols-[0.8fr_1.2fr] gap-9 items-center">
            <div>
              <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-void-cyan/30 bg-cyan-950/40 text-xs text-void-cyan tracking-wide font-mono"><Rocket className="w-3.5 h-3.5" aria-hidden="true" /> KICKSTARTER PRELAUNCH · SELF-HOSTED</span>
              <h1 className="mt-5 text-4xl sm:text-5xl xl:text-6xl font-black leading-[1.08] tracking-tight text-white">Level up <span className="bg-clip-text text-transparent bg-gradient-to-r from-void-purple via-indigo-300 to-void-cyan">in real life.</span></h1>
              <p className="mt-5 text-lg leading-relaxed text-zinc-200 font-medium">One gamified Life OS for the things that actually matter.</p>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-zinc-400">Plan your day, organize work, build sustainable habits, grow in faith and turn longer-term goals into action. See your progress in one dashboard instead of jumping between five different tools.</p>
              <div className="flex flex-col sm:flex-row gap-3 mt-7">
                <a href="#waitlist" className="flex items-center gap-2 justify-center rounded-xl px-5 py-3 min-h-[48px] font-bold text-sm bg-gradient-to-r from-void-purple to-indigo-600 text-white glow-purple hover:opacity-90">Get launch updates <ArrowRight className="w-4 h-4" aria-hidden="true" /></a>
                <Link href="/apps" className="flex items-center gap-2 justify-center rounded-xl px-5 py-3 min-h-[48px] font-bold text-sm border border-zinc-700 bg-zinc-900/60 text-zinc-200 hover:border-void-purple/70">Explore the apps <LayoutDashboard className="w-4 h-4" aria-hidden="true" /></Link>
              </div>
              <p className="mt-2 text-xs text-zinc-400">Free waitlist for founding-community and Kickstarter launch updates. No pledge or payment required.</p>
              <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-xs text-zinc-300">
                {["You choose the apps", "Your own hosting", "AI optional"].map((value) => <span key={value} className="inline-flex gap-1.5 items-center"><Check className="w-4 h-4 text-void-cyan" aria-hidden="true" />{value}</span>)}
              </div>
            </div>
            <figure className="relative border border-purple-500/35 rounded-2xl overflow-hidden bg-[#0c0b10] shadow-2xl shadow-purple-950/40">
              <div className="flex justify-between items-center gap-3 px-4 py-3 border-b border-zinc-800 bg-[#16131e]"><div className="flex items-center gap-1.5" aria-hidden="true"><span className="w-2 h-2 rounded-full bg-purple-400"/><span className="w-2 h-2 rounded-full bg-indigo-400"/><span className="w-2 h-2 rounded-full bg-cyan-400"/></div><span className="text-xs font-mono text-zinc-300">VOID OS · Your dashboard</span><span className="text-[10px] text-void-cyan font-mono">BUILD PREVIEW</span></div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/screens/dashboard.webp" alt="Real VOID OS demo dashboard displaying life-area levels, Brain Dump, a daily brief and to-do widgets." width={1600} height={1075} className="w-full h-auto" />
              <figcaption className="px-4 py-3 text-xs text-zinc-400 border-t border-zinc-800">Actual product screenshot with demo data. Development build; layout may evolve.</figcaption>
            </figure>
          </div>
        </section>
        <section id="life-pillars" className="max-w-7xl mx-auto px-4 md:px-6 py-12">
          <div className="max-w-2xl"><p className="text-void-cyan text-xs font-bold uppercase tracking-widest font-mono">One connected life system</p><h2 className="text-3xl sm:text-4xl font-black text-white mt-3">Five pillars. One direction.</h2><p className="text-zinc-400 text-sm sm:text-base leading-relaxed mt-3">Pick the areas you care about. The first release focuses on practical everyday tools, with additional apps planned over time.</p></div>
          <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-3 mt-7">
            {PILLARS.map((pillar, i) => {const Icon = ICONS[i]; return (
              <article key={pillar.name} className="rounded-2xl border border-zinc-800 bg-void-card/60 p-5 flex flex-col">
                <div className={"mb-3 " + COLORS[i]}><Icon className="w-7 h-7" aria-hidden="true" /></div><h3 className="text-xl text-white font-black">{pillar.name}</h3><p className="text-xs font-semibold text-zinc-200 mt-1">{pillar.subtitle}</p><p className="text-xs text-zinc-400 leading-relaxed mt-3 flex-1">{pillar.description}</p>
                <ul className="mt-4 pt-3 border-t border-zinc-800 space-y-2">{pillar.apps.map((slug) => <li key={slug}><Link href={"/apps/" + slug} className="text-xs text-purple-300 hover:text-white flex items-center gap-1.5 min-h-[32px]">{getProductFeature(slug)?.name}<ArrowRight className="w-3.5 h-3.5" aria-hidden="true"/></Link></li>)}</ul>
              </article>);})}
          </div>
          <Link href="/apps" className="mt-5 inline-flex items-center gap-2 text-purple-300 hover:text-white font-bold text-sm">See the full feature directory <ArrowRight className="w-4 h-4" aria-hidden="true"/></Link>
        </section>
        <BrainDumpDemo />
        <Waitlist developer/>
        <BetaInterestCallout/>
        <section className="max-w-7xl mx-auto px-4 md:px-6 py-7">
          <div className="rounded-3xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950/30 via-void-card/80 to-black/60 grid lg:grid-cols-2 gap-6 p-6 md:p-9">
            <div>
              <p className="uppercase text-void-cyan font-mono text-xs tracking-widest font-bold">Shared progress</p><h2 className="text-2xl md:text-3xl font-black text-white mt-3">Real actions. Real momentum.</h2><p className="text-zinc-300 text-sm mt-3 leading-relaxed">Every small action counts. Completing tasks and habits can contribute to shared life-area XP. Follow your progress over time, not just the number of boxes you ticked today.</p>
              <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">{["Mind", "Health", "Vocation", "Faith", "Discipline"].map((area, i) => <span key={area} className="rounded-full border border-zinc-700 px-3 py-1.5 text-xs text-zinc-200 font-semibold"><span aria-hidden="true" className={COLORS[i]}>● </span>{area}</span>)}</div>
              <Link href="/apps/dashboard" className="inline-flex mt-6 items-center gap-2 text-purple-300 hover:text-white font-bold text-sm">See life-area progress <ArrowRight className="w-4 h-4" aria-hidden="true"/></Link>
            </div>
            <div className="rounded-2xl border border-purple-500/25 bg-black/40 p-5 sm:p-6"><Sparkles className="text-void-cyan w-6 h-6" aria-hidden="true"/><h3 className="text-xl font-bold text-white mt-3">Meet Gideon.</h3><p className="text-zinc-300 text-sm mt-3 leading-relaxed">Your integrated helper for questions, navigation and supported commands. No AI key is needed for basic non-AI workflows. Bring your own supported AI key if you want richer language understanding.</p><p className="text-xs text-zinc-400 mt-3">Your choice, not another mandatory subscription.</p><Link href="/apps/gideon" className="inline-flex mt-5 items-center gap-2 text-purple-300 hover:text-white font-bold text-sm">Explore Gideon <ArrowRight className="w-4 h-4" aria-hidden="true"/></Link></div>
          </div>
        </section>
        <Showcase />
        <section className="max-w-6xl mx-auto px-4 md:px-6 py-12" id="pricing-section">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-void-card/70 border border-blue-500/40 p-6 sm:p-8">
              <Server className="w-7 h-7 text-void-cyan" aria-hidden="true"/><p className="font-mono text-xs uppercase tracking-wider text-void-cyan mt-4">The Kickstarter plan</p><h2 className="text-2xl font-black text-white mt-2">Install it. Own it.</h2>
              <p className="mt-3 text-sm text-zinc-300 leading-relaxed">The first campaign is for the self-hosted version: a ZIP to install on PHP/MySQL hosting that you control. The proposed software terms are a one-time purchase, ongoing use of the version you receive, and two years of updates. Optional paid upgrades may follow.</p>
              <ul className="mt-5 space-y-2 text-xs text-zinc-300"><li className="flex gap-2 items-center"><Lock className="w-4 h-4 text-void-cyan" aria-hidden="true"/>Your database, with hosting you manage.</li><li className="flex gap-2 items-center"><Zap className="w-4 h-4 text-void-cyan" aria-hidden="true"/>Optional AI usage with your own provider.</li></ul>
              <Link href="/kickstarter" className="mt-6 flex items-center gap-2 justify-center px-5 min-h-[46px] py-3 rounded-xl bg-gradient-to-r from-void-purple to-indigo-600 text-white text-sm font-bold hover:opacity-90">See campaign and proposed rewards <ArrowRight className="w-4 h-4" aria-hidden="true"/></Link>
            </div>
            <div className="rounded-2xl bg-void-card/50 border border-zinc-800 p-6 sm:p-8">
              <Rocket className="w-7 h-7 text-purple-300" aria-hidden="true"/>
              <p className="font-mono text-xs uppercase tracking-wider text-purple-300 mt-4">Follow the build</p>
              <h2 className="text-2xl font-black text-white mt-2">Be part of the launch.</h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300">Join the free waitlist for Kickstarter updates. You can also create a free community account and learn about the referral milestones, from Recruiter to Founding Backer and Backstage.</p>
              <p className="mt-3 text-xs text-zinc-400">A signup is not a pledge or guaranteed reward. The official campaign will confirm pricing and availability.</p>
              <a href="#waitlist" className="mt-6 px-5 py-3 min-h-[46px] w-full rounded-xl border border-zinc-700 text-zinc-200 font-bold text-sm hover:border-purple-500/70 inline-flex justify-center">Join the waitlist</a>
            </div>
          </div>
        </section>

        <Simulator/>
        <section className="max-w-5xl mx-auto px-4 md:px-6 pb-12 text-center"><a href="#waitlist" className="inline-flex gap-2 items-center rounded-xl bg-gradient-to-r from-void-purple to-indigo-600 px-5 py-3 min-h-[46px] mb-5 text-sm font-bold text-white">Get free launch updates <ArrowRight className="w-4 h-4" aria-hidden="true"/></a><p className="text-sm text-zinc-400">Already following the build? <Link href={user ? "/dev-journey" : "/login"} className="text-purple-300 font-bold hover:text-white">{user ? "Open the Dev Journey portal" : "Create a free community account or sign in"}</Link>.</p><p className="mt-3 text-xs text-zinc-400">Waitlist signup is free and is not a pledge, purchase or guaranteed campaign reward.</p></section>
      </main>
      <VisitorAiChatbot developer/>
      <MarketingFooter/>
    </div>
  );
}

