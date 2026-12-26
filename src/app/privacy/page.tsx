import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronLeft } from "lucide-react";
import { MarketingHeader } from "@/components/MarketingHeader";
import { MarketingFooter } from "@/components/MarketingFooter";
import { siteConfig } from "@/lib/site";

/**
 * What the site keeps about people, in plain words. It has to stay true to the code:
 * tests/privacy.test.cjs fails when the site starts keeping or sending something new.
 */
const UPDATED = "December 25, 2026";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What voidos.io keeps about you, why, which companies help us, and how to see, correct or delete your information.",
  alternates: { canonical: "/privacy" },
  openGraph: { title: "Privacy on voidos.io", description: "What this website keeps about you, why, and how to have it deleted.", url: "/privacy" },
};

const SHORT = [
  "You can read this website without an account, and without telling us who you are.",
  "We don't sell your information. There are no ads, and we set no tracking cookies.",
  "We use your email address only for what you signed up for.",
  "Write to us and we'll show you what we have about you, correct it or delete it.",
];

function Part({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mt-12 scroll-mt-32">
      <h2 className="text-2xl font-black text-white">{title}</h2>
      <div className="mt-4 space-y-4 leading-relaxed text-zinc-300">{children}</div>
    </section>
  );
}

function Item({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-void-card/60 p-5">
      <h3 className="font-bold text-white">{name}</h3>
      <div className="mt-2 space-y-3">{children}</div>
    </div>
  );
}

export default function PrivacyPage() {
  return (
    <div className="site min-h-screen flex flex-col">
      <MarketingHeader/>
      <main id="main-content" className="max-w-3xl w-full mx-auto px-4 md:px-6 py-10 flex-1">
        <Link href="/" className="inline-flex items-center gap-1.5 text-purple-300 hover:text-white text-sm"><ChevronLeft className="w-4 h-4" aria-hidden="true"/>Overview</Link>
        <h1 className="mt-5 text-4xl sm:text-5xl font-black leading-tight text-white tracking-tight">Your privacy on voidos.io</h1>
        <p className="mt-4 text-lg leading-relaxed text-zinc-300">What this website keeps about you, why, and how to have it deleted.</p>
        <p className="mt-2 text-sm text-zinc-400">Last updated {UPDATED}</p>

        <section className="mt-8 rounded-2xl border border-purple-500/35 bg-void-card/70 p-5 sm:p-6">
          <h2 className="text-xl font-black text-white">In short</h2>
          <ul className="mt-4 space-y-3 leading-relaxed text-zinc-200">
            {SHORT.map((line) => <li key={line} className="flex gap-3"><CheckCircle2 className="mt-0.5 w-5 h-5 shrink-0 text-void-cyan" aria-hidden="true"/>{line}</li>)}
          </ul>
        </section>

        <Part id="what" title="What we keep, and why">
          <Item name="When you visit">
            <p>We count visits to see which pages people read. For each page you open we keep the page, the time, your country, whether you&apos;re on a phone or a computer, and the website or link that brought you here.</p>
            <p>To tell visitors apart, we turn your IP address, your browser type and the date into a code. We keep the code, not the IP address, and it changes every day. If you&apos;re signed in, the visit is also linked to your account.</p>
          </Item>
          <Item name="Kickstarter waitlist">
            <p>Your email address, your first name if you add it, when you joined, and the website or link that brought you here. We use your address and name to send you Kickstarter updates, and the rest to see which posts bring people to the list. The site shows how many people joined, never who.</p>
            <p>If you join from the Home page of your account, we use your account&apos;s email address, and your account remembers that you joined.</p>
          </Item>
          <Item name="Beta list (closed)">
            <p>There are no beta testers, so nobody can sign up for this list any more. If you did, we still have your email address, your first name if you added it, where you wanted to test VOID OS, and when you agreed to hear from us. We only use them to tell you that there&apos;s no beta, and then we delete the list.</p>
          </Item>
          <Item name="Your account">
            <p>Your name, email address and password, when you joined, when you were last active, and who invited you if you used an invite link. Your password is stored scrambled, so we can&apos;t read it.</p>
            <p>We also keep what you add or choose yourself, like your profile, your settings and the apps you pick, and the badges you earn. Dave, who runs VOID OS, can see all of this except your password.</p>
          </Item>
          <Item name="Messages to Dave">
            <p>Only you and Dave can read what you write to Dave in the chat. It&apos;s kept with your name, so Dave knows who to answer.</p>
          </Item>
          <Item name="The chat guide">
            <p>Gideon&apos;s answers on this website are written in advance. What you type to Gideon stays in your browser. It isn&apos;t sent to us or to an AI.</p>
          </Item>
        </Part>

        <Part id="others" title="What other people can see">
          <p>Nothing, unless you choose a handle in Settings. Then anyone can open your public page, and search engines can list it. It shows your name, picture, bio, location and links, the month you joined, your badges, how many apps you picked and how many people you invited.</p>
          <p>With a handle you&apos;re also on the public leaderboard. You can switch that off in Settings, or clear your handle to take your page down. A profile picture can be opened by anyone who has its exact web address.</p>
        </Part>

        <Part id="cookies" title="Cookies and your browser">
          <p>Cookies keep you signed in. Our web host, Vercel, may also set a short-lived one when it checks that a visitor is a person and not a robot.</p>
          <p>Your browser remembers a few more things for you: your colour theme, that you&apos;ve seen the opening animation, an invite code until you sign up, your chat with Gideon, and which notifications you&apos;ve seen. You can clear them in your browser&apos;s settings. While you choose a new password, the open page also holds the pass from our email, until the password is saved.</p>
        </Part>

        <Part id="companies" title="Companies we work with">
          <ul className="space-y-4">
            <li><strong className="text-white">Vercel</strong> runs the website. Like any web host, it sees your IP address and browser type.</li>
            <li><strong className="text-white">Supabase</strong> keeps the database, the accounts and the profile pictures. It also sees your IP address and browser type, and keeps them with your sign-in.</li>
            <li><strong className="text-white">Resend</strong> sends our emails: the link to confirm a new account, the link to choose a new password, and the Kickstarter updates for the waitlist. It gets your email address, your first name if you gave it, and what the email says.</li>
            <li><strong className="text-white">YouTube</strong> plays the development videos on the Dev Journey page, for members. On that page, YouTube sees your visit and may set its own cookies.</li>
            <li><strong className="text-white">Kickstarter</strong> will run the campaign and take the payments, under its own privacy policy. We won&apos;t see your card details, only what we need to deliver your reward, like your name, your pledge and your email address.</li>
          </ul>
          <p>They may keep information outside Canada, for example in the United States, where other laws apply. We don&apos;t give your information to anyone else, unless the law requires it.</p>
        </Part>

        <Part id="how-long" title="How long we keep it">
          <ul className="space-y-3">
            <li><strong className="text-white">The waitlist and the closed beta list:</strong> until you ask us to take you off, or until we no longer need the list.</li>
            <li><strong className="text-white">Your account and messages:</strong> until you ask us to delete your account.</li>
            <li><strong className="text-white">Visits:</strong> there&apos;s no end date yet. If your account is deleted, its visits stay in the count but no longer point to you.</li>
          </ul>
        </Part>

        <Part id="ask" title="See, correct or delete your information">
          <p>You can change your profile and settings yourself. For anything else, write to us: to see what we have about you, correct it, leave a list or delete your account. It&apos;s free, and we&apos;ll answer within 30 days. Please write from the email address you gave us, so we know it&apos;s you.</p>
          <div className="rounded-2xl border border-purple-500/35 bg-void-card/70 p-5">
            <p>In charge of your information: <strong className="text-white">Dave, founder of VOID OS</strong></p>
            <p className="mt-2">Email: <a href={"mailto:" + siteConfig.privacyEmail} className="font-bold text-purple-300 underline hover:text-white break-words">{siteConfig.privacyEmail}</a></p>
          </div>
          <p>Not happy with our answer? You can complain to the <a href="https://www.priv.gc.ca/en/" className="text-purple-300 underline hover:text-white">Office of the Privacy Commissioner of Canada</a>.</p>
        </Part>

        <Part id="your-own" title="The VOID OS you install yourself">
          <p>This page is about the website. The VOID OS software runs on your own web hosting. What you put in it stays in your own database, where we can&apos;t see it, and nothing in it comes to us unless you choose to send it. Some features send what they need to another company, such as a weather service, or an AI company you connect yourself.</p>
        </Part>

        <Part id="children" title="Children">
          <p>This website isn&apos;t meant for children under 13. If a child has signed up, write to us and we&apos;ll delete the details.</p>
        </Part>

        <Part id="changes" title="Changes to this page">
          <p>When this page changes, so does the date at the top. If we want to use your information for something new, we&apos;ll ask you first.</p>
        </Part>
      </main>
      <MarketingFooter/>
    </div>
  );
}
