"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { BETA_CONTACT_CONSENT, BETA_ENVIRONMENTS } from "@/lib/beta-interest";

export function BetaInterestForm({ open }: { open: boolean }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [installEnvironment, setInstallEnvironment] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "accepted" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!open || status === "loading") return;
    setStatus("loading"); setMessage("");
    try {
      const response = await fetch("/api/beta-interest", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name, installEnvironment, consent, consentVersion: BETA_CONTACT_CONSENT, website }),
      });
      const result: { ok?: boolean; error?: string } = await response.json();
      if (response.ok && result.ok === true) {
        setStatus("accepted");
        setEmail(""); setName(""); setInstallEnvironment(""); setConsent(false); setWebsite("");
      } else {
        setStatus("error");
        setMessage(result.error || "We could not register your interest. Please try again later.");
      }
    } catch {
      setStatus("error");
      setMessage("We could not register your interest. Please try again later.");
    }
  }

  const input = "w-full px-4 py-3 rounded-xl border border-zinc-700 bg-[#0b0a10] text-sm text-white focus:outline-none focus:border-purple-400 min-h-[44px]";
  if (!open) return (
    <div className="rounded-2xl border border-zinc-800 bg-void-card/70 p-6">
      <p role="status" className="text-white font-bold">Beta interest signup is not open yet.</p>
      <p className="mt-2 text-zinc-300 text-sm leading-relaxed">We are preparing a safe way to collect beta interest. Please check back here. If you want general Kickstarter updates in the meantime, that is a separate signup.</p>
      <Link href="/kickstarter#waitlist" className="inline-flex gap-2 items-center mt-5 font-bold text-purple-300 hover:text-white text-sm min-h-[44px]">General launch waitlist <ArrowRight className="w-4 h-4" aria-hidden="true"/></Link>
    </div>
  );
  if (status === "accepted") return (
    <div role="status" className="rounded-2xl border border-emerald-500/40 bg-emerald-950/30 p-6">
      <CheckCircle2 className="w-7 h-7 text-emerald-300" aria-hidden="true"/>
      <h2 className="text-xl text-white font-black mt-3">Thanks for registering your interest.</h2>
      <p className="text-sm leading-relaxed text-zinc-200 mt-3">We have your beta interest. When critical fixes and install checks are complete, we will review volunteers and contact selected testers. This is not an invitation or download yet.</p>
      <p className="text-xs text-zinc-400 mt-4">You have not been added to the general Kickstarter waitlist.</p>
    </div>
  );
  return (
    <form onSubmit={submit} className="rounded-2xl border border-purple-500/30 bg-void-card/70 p-5 sm:p-7 space-y-4">
      <h2 className="text-2xl font-black text-white">Register beta interest</h2>
      <p className="text-sm text-zinc-400 leading-relaxed">No payment, account or download required. We will only use these details to review and contact volunteers about beta testing.</p>
      <label className="block text-sm text-zinc-200 font-medium">Email address <span className="text-purple-300">*</span>
        <input className={input + " mt-2"} type="email" autoComplete="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
      </label>
      <label className="block text-sm text-zinc-200 font-medium">First name (optional)
        <input className={input + " mt-2"} type="text" autoComplete="given-name" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="block text-sm text-zinc-200 font-medium">Where would you test self-hosting? (optional)
        <select className={input + " mt-2"} value={installEnvironment} onChange={(e) => setInstallEnvironment(e.target.value)}>
          <option value="">Choose an option</option>
          {BETA_ENVIRONMENTS.map((environment) => <option key={environment.value} value={environment.value}>{environment.label}</option>)}
        </select>
      </label>
      <div aria-hidden="true" className="absolute left-[-10000px] w-px h-px overflow-hidden">
        <label>Leave this field empty<input name="website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)}/></label>
      </div>
      <label className="flex items-start gap-3 border border-zinc-700 bg-black/30 p-3.5 rounded-xl leading-relaxed text-sm text-zinc-200 cursor-pointer">
        <input className="w-5 h-5 shrink-0 accent-purple-600 mt-0.5" type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required/>
        <span>I agree to be contacted about the self-hosted VOID OS beta and testing logistics only. <span className="font-bold text-white">This does not subscribe me to Kickstarter or other marketing updates.</span></span>
      </label>
      <button type="submit" disabled={status === "loading"} className="w-full flex justify-center items-center gap-2 min-h-[48px] py-3 px-4 rounded-xl font-bold text-white text-sm bg-gradient-to-r from-void-purple to-indigo-600 hover:opacity-90 disabled:opacity-60">
        {status === "loading" ? "Submitting…" : "Register beta interest"}<ArrowRight className="w-4 h-4" aria-hidden="true"/>
      </button>
      {status === "error" && <p role="alert" className="text-sm text-red-300">{message}</p>}
      <p className="text-xs text-zinc-400 leading-relaxed">Interest does not guarantee selection, access or a launch date. Beta testers will be invited only after critical fixes and installation checks. You can leave the list whenever you like. <Link href="/privacy" className="text-purple-300 underline hover:text-white">How we handle your details</Link></p>
    </form>
  );
}

