import type { ReactNode } from "react";

export const CARD = "rounded-2xl border border-zinc-800 bg-void-panel p-4 md:p-5";
export const BUTTON = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-void-panel px-4 text-sm font-bold text-white transition-colors hover:border-void-purple disabled:opacity-50";

/** A choice that changes what the page shows. Frame looks after the ones that are pressed. */
export function Pick({ to, on, className = "", children, title }: { to: string; on?: boolean; className?: string; children: ReactNode; title?: string }) {
  return <a data-pick="" href={to} title={title} aria-current={on ? "true" : undefined} className={className}>{children}</a>;
}

/** In place of a page that can't show anything. `script`: the database hasn't got the script yet that this page needs. */
export function NotHere({ script }: { script: boolean }) {
  return (
    <p role="status" className="mt-6 max-w-2xl rounded-xl border border-amber-500/40 bg-amber-950/30 p-4 text-sm leading-relaxed text-amber-200">
      {script ? <>This page needs one more database script first. Run it in Supabase, in the SQL Editor: <span className="break-all">supabase/migrations/20261225210000_admin_waitlist_and_numbers.sql</span></> : "This can't be read right now. Please try again in a moment."}
    </p>
  );
}
