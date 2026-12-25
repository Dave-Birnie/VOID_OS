"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type MouseEvent } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Users } from "lucide-react";
import { kickstarterUrl } from "@/lib/campaign";
import { askAsVisitor } from "@/lib/supabase/visitor";
import { visitSource } from "@/lib/visit-source";

// Everything that leads to the Kickstarter waitlist: the form, the block with the count, the box under the articles
// and the button in the header.

const GOAL = 50; // People on the list before the campaign opens.
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// What every form knows: how many people are on the list, and that this visitor has joined, so nobody is asked twice.
// It isn't kept anywhere: a page that is loaded again starts without it.
interface List { count?: number | null; joined: boolean } // No count: not known yet. null: it couldn't be read.
const START: List = { joined: false };
let list = START;
const ears = new Set<() => void>();
const set = (next: Partial<List>) => { list = { ...list, ...next }; ears.forEach((f) => f()); };
const listen = (f: () => void) => { ears.add(f); return () => { ears.delete(f); }; };
const useList = () => useSyncExternalStore(listen, () => list, () => START);

const FIELD = "min-h-[50px] min-w-0 w-full rounded-xl border border-zinc-600 bg-black/60 px-4 text-base text-white placeholder:text-zinc-400 focus:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40";

/** The form itself. With `full` it also asks for a first name. */
export function WaitlistForm({ full = false }: { full?: boolean }) {
  const { joined } = useList();
  const [state, setState] = useState<"" | "busy" | "failed" | "done">("");
  const mail = useRef<HTMLInputElement>(null), first = useRef<HTMLInputElement>(null), done = useRef<HTMLDivElement>(null);
  const campaign = kickstarterUrl();

  const join = async (e: FormEvent) => {
    e.preventDefault();
    const email = mail.current!.value, name = first.current?.value ?? "";
    if (state === "busy" || !email.trim()) return;
    setState("busy");
    const person = { email: email.trim().toLowerCase(), name: name.trim() || null };
    const add = (row: Record<string, unknown>) => askAsVisitor("void_waitlist", row).catch(() => ({ error: { code: "no answer" } }));
    let { error } = await add({ ...person, source: visitSource() });
    // Whatever went wrong, try once more without where they came from: joining matters more.
    if (error && error.code !== "23505") ({ error } = await add(person));
    // 23505: this address is on the list already. That gets the same words, so the page never says who is on it.
    if (error && error.code !== "23505") return setState("failed");
    setState("done");
    set({ joined: true, count: error || typeof list.count !== "number" ? list.count : list.count + 1 });
  };

  // The button they pressed is gone, so the message takes its place for people who don't use a mouse.
  useEffect(() => { if (joined && state === "done") done.current?.focus({ preventScroll: true }); }, [joined, state]);

  if (joined)
    return (
      <div ref={done} role="status" tabIndex={-1} className="flex items-start gap-3 rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-4 py-3.5 text-base leading-relaxed text-emerald-200 outline-none">
        <CheckCircle2 className="mt-1 h-5 w-5 shrink-0" aria-hidden="true" />
        <div>
          <p>You&apos;re on the list! We&apos;ll email you when the Kickstarter opens.</p>
          {campaign && <a href={campaign} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block py-1.5 font-bold text-white underline underline-offset-4">Follow it on Kickstarter too</a>}
        </div>
      </div>
    );

  const button = (
    <button type="submit" aria-busy={state === "busy"} className={"min-h-[50px] shrink-0 whitespace-nowrap rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 text-base font-bold text-snow transition hover:brightness-110" + (state === "busy" ? " opacity-60" : "")}>
      {state === "busy" ? "Joining…" : "Join the waitlist"}
    </button>
  );
  return (
    // "dialog": when someone is quicker than the page's scripts, the page and what they typed stay as they are.
    <form method="dialog" onSubmit={join} data-waitlist="" className="grid gap-2.5">
      <div className="flex flex-col gap-2.5 sm:flex-row">
        {full && <input ref={first} type="text" maxLength={80} autoComplete="given-name" placeholder="First name (optional)" aria-label="First name (optional)" className={FIELD + " sm:w-2/5"} />}
        <input ref={mail} type="email" required maxLength={254} autoComplete="email" placeholder="you@email.com" aria-label="Email address" className={FIELD + " sm:flex-1"} />
        {!full && button}
      </div>
      {full && <div className="grid sm:block">{button}</div>}
      {state === "failed" && <p role="alert" className="text-sm text-red-300">Something went wrong. Please try again in a moment.</p>}
      <noscript><p className="text-sm text-amber-200">Joining needs JavaScript, and it&apos;s switched off in your browser.</p></noscript>
      <p className="text-sm leading-relaxed text-zinc-400">Free, and only for Kickstarter updates. Leave whenever you like. <Link href="/privacy" className="text-purple-300 underline underline-offset-2 hover:text-white">Privacy</Link></p>
    </form>
  );
}

/** The block with the form and how many people have joined. */
export function Waitlist() {
  const { count } = useList(), known = typeof count === "number";
  const [shown, setShown] = useState(0), at = useRef(0);

  useEffect(() => {
    const got = (n: unknown) => set({ count: typeof n === "number" ? n : list.count ?? null });
    askAsVisitor("rpc/void_waitlist_count", {}).then(({ data }) => got(data), got);
  }, []);

  // Counts up from the number that was there.
  useEffect(() => {
    if (typeof count !== "number") return;
    const from = at.current, start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const p = calm() ? 1 : Math.min(Math.max(now - start, 0) / 900, 1);
      at.current = Math.round(from + (1 - Math.pow(1 - p, 3)) * (count - from));
      setShown(at.current);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [count]);

  const left = Math.max(GOAL - (count ?? 0), 0);
  return (
    <section id="waitlist" className="max-w-5xl mx-auto px-4 md:px-6 py-10 scroll-mt-28">
      <div className="relative overflow-hidden rounded-3xl border border-purple-500/40 bg-gradient-to-br from-purple-950/40 via-void-panel to-black p-6 md:p-10 shadow-2xl">
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-void-purple/30 rounded-full blur-[120px] pointer-events-none" />
        <div className="relative flex flex-col lg:flex-row gap-8 items-center">
          <div className="flex-1 w-full">
            <h2 className="text-3xl md:text-4xl font-black tracking-tight text-white">Be first in line when we launch.</h2>
            <p className="mt-3 text-base leading-relaxed text-zinc-300">
              Join the Kickstarter waitlist and we&apos;ll email you when the campaign opens. Help us reach <strong className="text-white">{GOAL} people</strong> before launch.
            </p>
            <div className="mt-6 max-w-lg"><WaitlistForm full /></div>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">Joining isn&apos;t a pledge, and it doesn&apos;t hold a spot or a reward for you.</p>
          </div>

          <div className="w-full lg:w-72 flex-shrink-0 rounded-2xl bg-black/50 border border-zinc-800 p-6 text-center">
            <p className="flex items-center justify-center gap-1.5 text-sm text-zinc-300"><Users className="w-3.5 h-3.5 text-void-cyan" aria-hidden="true" /> On the waitlist</p>
            <p className="mt-2 flex items-end justify-center gap-1.5">
              <span className="text-5xl font-black text-white tabular-nums">{known ? shown : "—"}</span>
              <span className="text-lg text-zinc-400 font-bold mb-1">/ {GOAL}</span>
            </p>
            <div className="mt-4 h-3 w-full rounded-full bg-zinc-800 overflow-hidden" role="progressbar" aria-valuenow={known ? Math.min(shown, GOAL) : undefined} aria-valuemin={0} aria-valuemax={GOAL} aria-label="Waitlist progress">
              <div className="h-full rounded-full bg-gradient-to-r from-void-purple to-void-cyan transition-[width] duration-700 ease-out" style={{ width: `${known ? Math.min((shown / GOAL) * 100, 100) : 0}%` }} />
            </div>
            <p className="mt-3 text-sm text-zinc-400">
              {!known ? (count === null ? "Live count unavailable" : "\u00a0") : left > 0 ? <><strong className="text-void-cyan">{left}</strong> to go to reach our goal</> : <span className="text-void-cyan font-bold">Goal reached. Thank you!</span>}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** For the blog: what VOID OS is, in one sentence, and the form. */
export function WaitlistNote() {
  return (
    <aside className="mt-12 rounded-2xl border border-purple-500/40 bg-void-card/70 p-6 sm:p-8">
      <h2 className="text-2xl font-black tracking-tight text-white">VOID OS is coming to Kickstarter.</h2>
      <p className="mt-2 mb-5 text-base leading-relaxed text-zinc-300">It turns your to-dos, workouts, prayers and goals into a game, on your own web hosting. Join the waitlist and we&apos;ll email you when it opens.</p>
      <WaitlistForm />
      <Link href="/" className="mt-3 inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-purple-300 hover:text-white">See what it does <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
    </aside>
  );
}

/** The header's button. On a page with the form it goes to the nearest one, ready to type; elsewhere to the Kickstarter page. */
export function WaitlistButton() {
  const { joined } = useList();
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const middle = window.innerHeight / 2, away = (form: Element) => { const { top, bottom } = form.getBoundingClientRect(); return Math.abs((top + bottom) / 2 - middle); };
    const form = [...document.querySelectorAll("form[data-waitlist]")].sort((a, b) => away(a) - away(b))[0];
    if (!form) return;
    e.preventDefault();
    form.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" });
    form.querySelector<HTMLInputElement>("input[type=email]")!.focus({ preventScroll: true });
  };
  if (joined) return <span className="inline-flex min-h-[42px] items-center gap-2 text-sm font-bold text-emerald-300"><CheckCircle2 className="h-4 w-4" aria-hidden="true" />You&apos;re on the list</span>;
  return <Link href="/kickstarter#waitlist" onClick={go} className="inline-flex min-h-[42px] items-center whitespace-nowrap rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-4 text-sm font-bold text-snow transition hover:brightness-110">Join the waitlist</Link>;
}
