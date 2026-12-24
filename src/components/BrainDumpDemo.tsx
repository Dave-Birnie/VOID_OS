"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, Bot, Check, ClipboardList, ListTodo, Pause, Play, RotateCcw, Sparkles, Trees } from "lucide-react";

const example = "Buy printer paper to Daily Ops\nPrepare project update to Field Base by Friday";
const DURATION = 10600;

export function BrainDumpDemo({ detail = false }: { detail?: boolean }) {
  const region = useRef<HTMLDivElement>(null);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { setReduced(motion.matches); if (motion.matches) { setElapsed(DURATION); setPlaying(false); } };
    update();
    motion.addEventListener("change", update);
    const target = region.current;
    if (!target || !("IntersectionObserver" in window)) { setInView(true); return () => motion.removeEventListener("change", update); }
    const observer = new IntersectionObserver((entries) => setInView(entries.some((entry) => entry.isIntersecting)), { threshold: 0.2 });
    observer.observe(target);
    return () => { observer.disconnect(); motion.removeEventListener("change", update); };
  }, []);

  useEffect(() => {
    if (!playing || !inView || reduced || elapsed >= DURATION) return;
    const timer = window.setTimeout(() => setElapsed((time) => Math.min(time + 65, DURATION)), 65);
    return () => window.clearTimeout(timer);
  }, [playing, inView, reduced, elapsed]);

  const typed = example.slice(0, Math.max(0, Math.floor((elapsed - 350) / 48)));
  const sorting = elapsed >= 4400;
  const ready = elapsed >= 5350;
  const done = elapsed >= DURATION;
  const phase = !sorting ? "01 Capture" : !ready ? "02 Sort" : "03 Review";
  const replay = () => { setElapsed(reduced ? DURATION : 0); setPlaying(!reduced); };
  const title = detail ? "See the Brain Dump workflow" : "One brain dump. Two organized lists.";

  return (
    <section id="brain-dump-demo" className={(detail ? "max-w-6xl px-4 md:px-6" : "max-w-[1240px] px-5") + " mx-auto py-12"}>
      <div className="grid gap-7 lg:grid-cols-[0.75fr_1.3fr] items-center">
        <div>
          {detail && <span className="inline-flex gap-2 items-center text-xs font-mono uppercase tracking-widest font-bold text-void-cyan"><Sparkles className="w-4 h-4" aria-hidden="true"/> Animated product walkthrough</span>}
          <h2 className="mt-4 text-3xl font-black text-white sm:text-4xl leading-tight">{title}</h2>
          <p className="mt-4 text-base leading-relaxed text-zinc-300">Type or say what’s on your mind. VOID OS sorts it into the right apps, and saves nothing until you say yes.</p>
          {detail && <ol className="mt-6 space-y-4 text-sm text-zinc-300">
            {[
              ["Capture", "Type or talk instead of opening multiple apps."],
              ["Sort", "Send a personal to-do to Daily Ops and a work task to Field Base."],
              ["Review", "Check the suggested actions before saving anything."],
            ].map(([heading, body], i) => (
              <li key={heading} className="flex gap-3">
                <span aria-hidden="true" className="rounded-lg bg-purple-500/10 text-purple-300 border border-purple-500/30 px-2.5 py-1 font-mono text-xs h-fit">0{i + 1}</span>
                <div><strong className="block text-white">{heading}</strong><span className="block mt-1 text-zinc-400">{body}</span></div>
              </li>
            ))}
          </ol>}
          {!detail && <Link href="/apps/brain-dump" className="mt-7 inline-flex items-center gap-2 text-purple-300 hover:text-white font-bold text-sm">Explore Brain Dump <ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>}
        </div>
        <div ref={region} className="rounded-3xl border border-purple-500/35 bg-[#151020] p-4 sm:p-5 shadow-2xl shadow-purple-950/40">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-purple-500/20 text-purple-300"><Bot className="w-5 h-5" aria-hidden="true" /></div>
              <div><p className="font-mono text-xs text-zinc-200 font-bold">VOID OS</p><p className="text-[11px] text-zinc-400">Example workflow · not live data</p></div>
            </div>
            <span aria-hidden="true" className="text-xs font-mono rounded-full bg-void-cyan/10 text-void-cyan px-3 py-1.5">{phase}</span>
          </div>
          {/* Static description is available to screen readers rather than announcing typing character by character. */}
          <p className="sr-only">In this illustrated demonstration, the user enters “Buy printer paper to Daily Ops” and “Prepare project update to Field Base by Friday.” Sorting produces one suggested personal task and one suggested work task, due Friday. The tasks are shown for review and are not saved automatically.</p>
          <div aria-hidden="true" className="rounded-xl bg-black/40 border border-zinc-700 px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-white font-bold text-sm flex gap-2 items-center"><ClipboardList className="w-4 h-4 text-purple-300"/> Brain Dump</span>
              <span className="text-zinc-400 text-[10px] font-mono">DEMO INPUT</span>
            </div>
            <div className="h-28 sm:h-24 mt-3 text-[13px] leading-6 sm:text-sm text-zinc-200 whitespace-pre-wrap break-words p-3 rounded-lg border border-zinc-800 bg-[#0a0910]">
              {typed || <span className="text-zinc-500">One thing per line, and where it goes:</span>}
              {!sorting && !reduced && !done && <span className="inline-block h-4 w-0.5 bg-purple-300 ml-0.5 align-middle" />}
            </div>
            <div className={"mt-3 rounded-lg px-4 py-2.5 text-xs text-center font-bold " + (sorting ? "bg-purple-700/30 text-purple-200" : "bg-purple-600 text-white")}>
              {ready ? "Sorted for review" : sorting ? "One moment…" : "Sort it out"}
            </div>
          </div>
          <div aria-hidden="true" className="flex items-center justify-center h-11">
            <ArrowDown className={"w-5 h-5 motion-safe:transition-opacity " + (sorting ? "text-void-cyan opacity-100" : "text-zinc-500 opacity-25")} />
          </div>
          <div aria-hidden="true" className="min-h-[232px] border border-zinc-700 rounded-xl bg-black/40 p-3">
            <div className="flex justify-between items-center gap-2">
              <span className="text-white font-bold text-sm">Your brain dump</span>
              <span className="rounded-md px-2 py-1 text-[10px] text-amber-200 bg-amber-500/10">{ready ? "2 pending" : "Not saved"}</span>
            </div>
            <p className="text-[11px] text-zinc-400 mt-2">Here is what I have. Change anything that looks wrong, then save it.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
              {[
                { text: "Buy printer paper", app: "Daily Ops", info: "No due date · Normal · Once", Icon: ListTodo, color: "text-purple-300", wait: ready },
                { text: "Prepare project update", app: "Field Base", info: "Friday · Normal", Icon: Trees, color: "text-emerald-300", wait: elapsed >= 6150 },
              ].map(({ text, app, info, Icon, color, wait }) => (
                <div key={app} className={"rounded-lg border border-zinc-800 bg-[#15111f] p-3 motion-safe:transition-all motion-safe:duration-500 " + (wait ? "opacity-100 translate-y-0" : "opacity-20 translate-y-1")}>
                  <div className={"flex items-center gap-1.5 text-xs font-mono " + color}><Icon className="w-4 h-4"/>{app}</div>
                  <p className="mt-2 text-sm font-bold text-white">{text}<span className="float-right ml-2 text-zinc-400" aria-hidden="true">×</span></p><p className="text-[11px] mt-1 text-zinc-400">{info}</p>
                </div>
              ))}
            </div>
            {ready && <div className="mt-3 flex gap-2 text-xs font-bold"><span className="rounded-md bg-purple-600 text-white px-3 py-2">Yes, save all 2</span><span className="rounded-md border border-zinc-700 text-zinc-300 px-3 py-2">No</span></div>}
            <div className="mt-3 flex gap-2 items-center text-[11px] text-zinc-300"><Check className="w-3.5 h-3.5 text-void-cyan" /> Nothing has been saved yet.</div>
          </div>
          <div className="mt-4 bg-zinc-800 rounded-full h-1.5 overflow-hidden" aria-hidden="true">
            <div className="h-full bg-gradient-to-r from-void-purple to-void-cyan" style={{ width: (elapsed / DURATION * 100) + "%" }}/>
          </div>
          <div className="flex flex-wrap justify-between items-center gap-2 mt-2">
            <span className="text-[11px] text-zinc-400">Silent illustrated demo · {reduced ? "Reduced motion" : "11 sec"}</span>
            <div className="flex items-center gap-2">
              {!done && !reduced && <button type="button" onClick={() => setPlaying((p) => !p)} className="inline-flex gap-1.5 items-center px-3 py-2 min-h-[44px] rounded-lg border border-zinc-700 text-zinc-200 text-xs hover:bg-zinc-800">{playing ? <><Pause className="w-4 h-4" aria-hidden="true"/>Pause</> : <><Play className="w-4 h-4" aria-hidden="true"/>Play</>}</button>}
              <button type="button" onClick={replay} className="inline-flex items-center px-3 py-2 min-h-[44px] gap-1.5 rounded-lg border border-zinc-700 text-zinc-200 text-xs hover:bg-zinc-800"><RotateCcw className="w-4 h-4" aria-hidden="true" />Replay</button>
            </div>
          </div>
        </div>
      </div>
      {detail && <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:justify-between rounded-2xl border border-purple-500/30 bg-purple-950/25 p-4 sm:p-5"><p className="text-sm text-zinc-300"><strong className="text-white">Want to try it in your own Life OS?</strong> Get free updates on the first release and proposed Kickstarter rewards. No payment required.</p><Link href={detail ? "/kickstarter#waitlist" : "#waitlist"} className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 min-h-[44px] bg-void-purple hover:bg-purple-600 font-bold text-white text-sm">Join the waitlist <ArrowRight className="w-4 h-4" aria-hidden="true"/></Link></div>}
    </section>
  );
}

