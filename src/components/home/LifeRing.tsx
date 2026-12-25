"use client";

import { useEffect, useState } from "react";
import { Check, Pause, Play } from "lucide-react";
import { useMotion } from "./useMotion";

// The five life areas, in the product's own colours (the light ones are in look.css), and one small task for each.
const AREAS = [
  { name: "Mind", color: "var(--mind,#9085e9)", task: "Read ten pages", dx: "0px", dy: "90px" },
  { name: "Health", color: "var(--health,#1baf7a)", task: "Walk 20 minutes", dx: "-90px", dy: "30px" },
  { name: "Vocation", color: "var(--vocation,#3987e5)", task: "Send the quote", dx: "-60px", dy: "-70px" },
  { name: "Faith", color: "var(--faith,#e0a021)", task: "Pray for a friend", dx: "60px", dy: "-70px" },
  { name: "Discipline", color: "var(--discipline,#e0609a)", task: "Plan tomorrow", dx: "90px", dy: "30px" },
] as const;

const point = (r: number, deg: number) => { const a = (deg * Math.PI) / 180; return `${(200 + r * Math.cos(a)).toFixed(2)} ${(200 + r * Math.sin(a)).toFixed(2)}`; };
const arc = (i: number) => { const mid = -90 + 72 * i; return `M ${point(168, mid - 29)} A 168 168 0 0 1 ${point(168, mid + 29)}`; };

/** The logo's broken ring as a game: each task that is ticked fills one life area, and a full ring is a level. */
export function LifeRing() {
  const { ref, inView, reduced } = useMotion<HTMLDivElement>(0.3);
  const [done, setDone] = useState<number[]>([]);
  const [level, setLevel] = useState(7);
  const [auto, setAuto] = useState(true);
  const full = done.length === AREAS.length;

  // It plays by itself until someone taps a task. Then it is theirs.
  useEffect(() => {
    if (!auto || reduced || !inView || full) return;
    const timer = window.setTimeout(() => setDone((d) => [...d, AREAS.findIndex((_, i) => !d.includes(i))]), done.length ? 1300 : 1000);
    return () => window.clearTimeout(timer);
  }, [auto, reduced, inView, full, done]);

  // A full ring levels up, then starts again.
  useEffect(() => {
    if (!full) return;
    const up = window.setTimeout(() => setLevel((l) => l + 1), 450);
    const again = window.setTimeout(() => setDone([]), 3400);
    return () => { window.clearTimeout(up); window.clearTimeout(again); };
  }, [full]);

  const tap = (i: number) => {
    setAuto(false);
    if (!full) setDone((d) => (d.includes(i) ? d.filter((x) => x !== i) : [...d, i]));
  };

  return (
    <div ref={ref} className={"life" + (full ? " life-full" : "")}>
      <div className="life-ring">
        <span className="life-burst" aria-hidden="true" /><span className="life-burst life-burst-2" aria-hidden="true" />
        <svg viewBox="0 0 400 400" aria-hidden="true" focusable="false">
          <defs><linearGradient id="lifeV" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#a855f7" /><stop offset=".5" stopColor="#6366f1" /><stop offset="1" stopColor="#06b6d4" /></linearGradient></defs>
          <circle className="life-orbit" cx="200" cy="200" r="192" />
          <circle className="life-orbit life-orbit-2" cx="200" cy="200" r="132" />
          {AREAS.map((a, i) => (
            <g key={a.name} style={{ color: a.color }}>
              <path d={arc(i)} className="life-track" />
              <path d={arc(i)} className={"life-fill" + (done.includes(i) ? " on" : "")} pathLength={100} />
            </g>
          ))}
          <path className="life-v" d="M 145 148 L 200 218 L 255 148 L 225 148 L 200 186 L 175 148 Z" fill="url(#lifeV)" />
        </svg>
        <p className="life-level" aria-hidden="true"><small>{full ? "Level up!" : "Level"}</small><b key={level}>{level}</b></p>
      </div>
      <ul className="life-tasks" aria-label="Try it: tick a task and fill a life area">
        {AREAS.map((a, i) => {
          const on = done.includes(i);
          return (
            <li key={a.name} style={{ "--c": a.color, "--dx": a.dx, "--dy": a.dy } as React.CSSProperties}>
              <button type="button" aria-pressed={on} onClick={() => tap(i)} className={on ? "on" : ""}>
                <i aria-hidden="true">{on && <Check strokeWidth={3.5} />}</i>
                <span><b>{a.task}</b><small>{a.name}</small></span>
              </button>
              {on && <em aria-hidden="true">+10 XP</em>}
            </li>
          );
        })}
      </ul>
      <p className="life-note">A small demo. Tap a task yourself.
        {!reduced && <button type="button" onClick={() => setAuto((a) => !a)}>{auto ? <><Pause aria-hidden="true" />Pause</> : <><Play aria-hidden="true" />Play</>}</button>}
      </p>
    </div>
  );
}
