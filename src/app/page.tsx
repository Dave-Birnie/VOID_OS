"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { SplashScreen } from "@/components/SplashScreen";
import { VisitorAiChatbot } from "@/components/VisitorAiChatbot";
import { Waitlist } from "@/components/Waitlist";
import { BrainDumpDemo } from "@/components/BrainDumpDemo";
import { MarketingFooter } from "@/components/MarketingFooter";
import { useSessionProfile } from "@/lib/useSessionProfile";
import { ArrowRight } from "lucide-react";
import { LifeRing } from "@/components/home/LifeRing";
import { DayWalk } from "@/components/home/DayWalk";
import { Stats } from "@/components/home/Stats";
import { Roadmap } from "@/components/home/Roadmap";
import { FIRST_LAUNCH } from "@/lib/campaign";
import "./home.css";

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
    <div className="home min-h-screen flex flex-col selection:bg-void-purple selection:text-white">
      <div className="home-sky" aria-hidden="true"><i /><i /></div>
      {showSplash && <SplashScreen onDismiss={dismissSplash} />}
      <Header mode="developer" user={user} />
      <main id="main-content" className="flex-1">
        <section className="hero">
          <div className="hero-text">
            <p className="slogan">Upgrade your life. Remove the <em>void</em>.</p>
            <h1>Level up <span>in real life.</span></h1>
            <p className="hero-lead">VOID OS puts your to-dos, workouts, prayers and goals on one dashboard, and turns doing them into a game. It runs on your own hosting, with no monthly fee.</p>
            <div className="hero-go"><a href="#waitlist" className="go">Notify me at launch <ArrowRight aria-hidden="true" /></a><Link href="/kickstarter#reward-tiers" className="go-2">See the tiers</Link></div>
            <p className="hero-when"><b>First-version target for Early Bird and Builder, if Kickstarter is successfully funded: {FIRST_LAUNCH}.</b> Through 2027, we aim for one or two apps per month, released only as testing passes. Dates and cadence are not guaranteed.</p>
          </div>
          <LifeRing />
        </section>
        <Stats />
        <DayWalk />
        <BrainDumpDemo />
        <Roadmap />
        <Waitlist developer />
        <p className="text-center text-sm text-zinc-400 px-4 pt-2 pb-14">Already following the build? <Link href={user ? "/dev-journey" : "/login"} className="text-purple-300 font-bold hover:text-white">{user ? "Open the Dev Journey portal" : "Sign in or create a free account"}</Link></p>
      </main>
      <VisitorAiChatbot developer />
      <MarketingFooter />
    </div>
  );
}
