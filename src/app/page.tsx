"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { SplashScreen } from "@/components/SplashScreen";
import { VisitorAiChatbot } from "@/components/VisitorAiChatbot";
import { Waitlist, WaitlistForm } from "@/components/Waitlist";
import { Showcase } from "@/components/Showcase";
import { MarketingFooter } from "@/components/MarketingFooter";
import { useSessionProfile } from "@/lib/useSessionProfile";
import { ArrowRight } from "lucide-react";
import { LifeRing } from "@/components/home/LifeRing";
import { DayWalk } from "@/components/home/DayWalk";
import { Stats } from "@/components/home/Stats";
import { Roadmap } from "@/components/home/Roadmap";
import { ALL_APPS, FIRST_LAUNCH } from "@/lib/campaign";
import { DEMOS } from "@/lib/demos";
import { onFromHome } from "@/lib/sign-in-words";
import "./home.css";

const BRAIN_DUMP = [{ slug: "brain-dump", name: "Brain Dump", label: "Get it out of your head", ai: "AI optional", demo: DEMOS["brain-dump"] }];

export default function HomePage() {
  const [showSplash, setShowSplash] = useState(false);
  const [invited, setInvited] = useState(false);
  const { profile: user } = useSessionProfile();
  useEffect(() => {
    const on = onFromHome(location.hash); // Somebody pressed a link in an email of ours.
    if (on) return location.replace(on);
    try { if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && !localStorage.getItem("void_os_splash_seen")) setShowSplash(true); } catch {}
    try { setInvited(/[?&]ref=\w/.test(location.search) || !!localStorage.getItem("void_ref")); } catch {}
  }, []);
  const dismissSplash = () => {
    try { localStorage.setItem("void_os_splash_seen", "1"); } catch {}
    setShowSplash(false);
  };
  return (
    <div className="site home min-h-screen flex flex-col selection:bg-void-purple selection:text-snow">
      <div className="home-sky" aria-hidden="true"><i /><i /></div>
      {showSplash && <SplashScreen onDismiss={dismissSplash} />}
      <Header mode="developer" user={user} />
      <main id="main-content" className="flex-1">
        <section className="hero">
          <div className="hero-text">
            <p className="slogan">Upgrade your life. Remove the <em>void</em>.</p>
            <h1>Level up <span>in real life.</span></h1>
            <p className="hero-lead">VOID OS puts your to-dos, workouts, prayers and goals on one dashboard, and turns doing them into a game. It runs on your own hosting, with no monthly fee. AI is optional.</p>
            <div className="hero-join"><p><b>Coming to Kickstarter.</b> We&apos;ll email you when it opens.</p><WaitlistForm />{invited && !user && <p className="hero-invited">A friend invited you. <a href="/login">Create a free account</a> and you both get a badge.</p>}</div>
            <p className="hero-when"><b>If the Kickstarter is funded, version one is planned for the {FIRST_LAUNCH}.</b> New apps follow every few weeks. The goal is all 20 by the {ALL_APPS}. <Link href="/kickstarter#reward-tiers">See the tiers</Link></p>
          </div>
          <LifeRing />
        </section>
        <Stats />
        <DayWalk />
        <Showcase id="brain-dump-demo" flip apps={BRAIN_DUMP} after={<><Link href="/apps" className="go">See every app in action <ArrowRight aria-hidden="true" /></Link><Link href="/apps/brain-dump" className="go-2">More about Brain Dump</Link></>}>
          <h2>One brain dump. <span>Two organized lists.</span></h2>
          <p className="show-lead">Type or say what&apos;s on your mind. VOID OS sorts it into the right apps, and saves nothing until you say yes.</p>
        </Showcase>
        <Roadmap />
        <Waitlist />
        <p className="text-center text-sm text-zinc-400 px-4 pt-2 pb-14">Already following the build? <a href={user ? "/dev-journey" : "/login"} className="text-purple-300 font-bold hover:text-white">{user ? "Open Dev Journey" : "Sign in or create a free account"}</a></p>
      </main>
      <VisitorAiChatbot developer />
      <MarketingFooter />
    </div>
  );
}
