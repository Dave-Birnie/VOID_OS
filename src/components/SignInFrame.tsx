import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { LookButton } from "@/components/Look";

// What the sign-in page and the password page share. Both are made for each visit, and both come dark and light.

/** `children` go in the box, `below` goes under it. */
export function SignInFrame({ children, below }: { children: ReactNode; below?: ReactNode }) {
  return (
    <main id="main-content" className="site relative min-h-screen flex items-center justify-center px-4 py-16 grid-bg">
      <div className="absolute right-3 top-3"><LookButton /></div>
      <div className="w-full max-w-sm">
        <Link href="/" aria-label="VOID OS home" className="flex items-center justify-center gap-3 mb-8">
          <div className="w-10 h-10">
            <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false" className="w-full h-full drop-shadow-[0_0_12px_rgba(168,85,247,var(--glow,0.6))]">
              <path d="M 100,20 A 80,80 0 0,1 175,75" fill="none" stroke="url(#logoGrad)" strokeWidth="14" />
              <path d="M 100,20 A 80,80 0 0,0 25,75" fill="none" stroke="url(#logoGrad)" strokeWidth="14" />
              <path d="M 25,125 A 80,80 0 0,0 100,180" fill="none" stroke="url(#logoGrad)" strokeWidth="14" />
              <path d="M 175,125 A 80,80 0 0,1 100,180" fill="none" stroke="url(#logoGrad)" strokeWidth="14" />
              <path d="M 30,75 L 100,165 L 170,75 L 132,75 L 100,125 L 68,75 Z" fill="url(#logoGrad)" />
            </svg>
          </div>
          <span className="font-black text-2xl tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-void-purple via-indigo-400 to-void-cyan font-mono">
            VOID OS
          </span>
        </Link>

        <div className="bg-void-panel border border-purple-500/30 rounded-3xl p-6 md:p-8 shadow-2xl">{children}</div>
        {below}

        <p className="text-center mt-6">
          <Link href="/" className="font-mono text-zinc-500 text-xs hover:text-void-purple transition-colors">
            &larr; Back to voidos.io
          </Link>
        </p>
      </div>
    </main>
  );
}

export function NotConnected() {
  return (
    <div className="bg-amber-500/5 border border-amber-500/30 rounded-xl p-4 mb-6" role="status">
      <p className="text-amber-300 font-mono text-[10px] uppercase tracking-wide mb-1">
        // Backend not connected
      </p>
      <p className="text-zinc-400 text-xs leading-relaxed">
        Set <code className="text-void-cyan">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
        <code className="text-void-cyan">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to enable sign in.
      </p>
    </div>
  );
}

/** `beside` sits at the right end, inside the field. On phones the words are 16px: an iPhone zooms in on anything smaller. */
export function Field({ id, label, icon: Icon, beside, ...input }: { id: string; label: string; icon: LucideIcon; beside?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
        {label}
      </label>
      <div className="relative">
        <Icon className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" aria-hidden="true" />
        <input
          id={id}
          {...input}
          className={`w-full pl-10 ${beside ? "pr-16" : "pr-4"} py-2.5 rounded-xl border border-zinc-800 bg-black/60 text-base sm:text-xs text-white focus:outline-none focus:border-void-purple min-h-[44px]`}
        />
        {beside && <div className="absolute inset-y-0 right-1 flex items-center">{beside}</div>}
      </div>
    </div>
  );
}

export const mainButton = "w-full mt-2 py-3.5 rounded-xl font-mono font-bold text-xs bg-gradient-to-r from-void-purple to-void-blue text-snow glow-purple hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 min-h-[44px] disabled:opacity-50 disabled:cursor-not-allowed";

export function MainButton({ children, ...button }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="submit" {...button} className={mainButton}>
      {children}
      <ArrowRight className="w-4 h-4" aria-hidden="true" />
    </button>
  );
}

/** What went wrong, and what went well. */
export function Said({ error, notice }: { error: string | null; notice: string | null }) {
  return (
    <>
      {error && (
        <p className="text-red-400 text-sm leading-relaxed" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="text-emerald-400 text-sm leading-relaxed" role="status">
          {notice}
        </p>
      )}
    </>
  );
}
