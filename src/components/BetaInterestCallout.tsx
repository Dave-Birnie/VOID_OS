import Link from "next/link";
import { ArrowRight, FlaskConical } from "lucide-react";

export function BetaInterestCallout() {
  return (
    <aside aria-label="Self-hosted beta" className="max-w-5xl mx-auto px-4 md:px-6 py-4">
      <div className="rounded-2xl border border-purple-500/30 bg-purple-950/20 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex gap-2 items-center text-void-cyan font-mono font-bold text-xs uppercase tracking-wider"><FlaskConical className="w-4 h-4" aria-hidden="true"/>Beta preparation</span>
          <h2 className="text-xl text-white font-black mt-2">Interested in testing the self-hosted beta?</h2>
          <p className="text-sm text-zinc-400 mt-2 leading-relaxed">We are preparing a small group of testers for after critical fixes. Find out what testing involves and how to register your interest separately from the Kickstarter list.</p>
        </div>
        <Link href="/beta" className="inline-flex items-center justify-center gap-2 shrink-0 px-4 py-3 min-h-[44px] rounded-xl border border-purple-500/50 bg-purple-950/35 text-purple-200 font-bold text-sm hover:text-white hover:border-purple-400">Beta testing details <ArrowRight className="w-4 h-4" aria-hidden="true"/></Link>
      </div>
    </aside>
  );
}

