"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";
import { LookPicture, LookSwitch } from "@/components/Look";
import { useMotion } from "./useMotion";

// Real screens of the test build, with a made-up person's data. Each one is in public/screens/looks twice, dark and light, with the same things on it.
const DAY = [
  { time: "6:30 AM", app: "Daily Brief", slug: "daily-brief", img: "brief", title: "Wake up to a plan", text: "Weather, to-dos, prayers and what to do first, on one page." },
  { time: "9:00 AM", app: "Daily Ops", slug: "daily-ops", img: "ops", title: "Get the right things done", text: "Finish your daily goal and earn XP for every task." },
  { time: "12:15 PM", app: "Battle Board", slug: "battle-board", img: "board", title: "Turn your week into a board", text: "25 squares, built around the equipment you own." },
  { time: "5:30 PM", app: "Exercise DB", slug: "exercise-db", img: "exercises", title: "Know how to train", text: "Tap a muscle to see what you can do with your gear." },
] as const;
const HOLD = 5000;

export function DayWalk() {
  const { ref, inView, reduced } = useMotion<HTMLElement>(0.35);
  const [at, setAt] = useState(0);
  const [auto, setAuto] = useState(true);
  const moving = auto && inView && !reduced;

  useEffect(() => {
    if (!moving) return;
    const timer = window.setTimeout(() => setAt((n) => (n + 1) % DAY.length), HOLD);
    return () => window.clearTimeout(timer);
  }, [moving, at]);

  const pick = (n: number) => { setAt(n); setAuto(false); };
  return (
    <section ref={ref} id="your-day" className="day">
      <div className="day-text">
        <h2>Your whole day, <span>in one place.</span></h2>
        <ol>
          {DAY.map((d, i) => (
            <li key={d.slug} className={i === at ? "on" : ""}>
              <button type="button" aria-pressed={i === at} onClick={() => pick(i)}><time>{d.time}</time><b>{d.title}</b></button>
              <div className="day-more"><div><p>{d.text}</p><Link href={"/apps/" + d.slug} tabIndex={i === at ? 0 : -1}>{d.app} <ArrowRight aria-hidden="true" /></Link></div></div>
              <u aria-hidden="true">{i === at && moving && <i style={{ animationDuration: HOLD + "ms" }} />}</u>
            </li>
          ))}
        </ol>
        <div className="day-foot">
          <div className="day-look"><span>See it in</span><LookSwitch /></div>
          {!reduced && <button type="button" className="day-play" onClick={() => setAuto((a) => !a)}>{auto ? <><Pause aria-hidden="true" />Pause</> : <><Play aria-hidden="true" />Play</>}</button>}
        </div>
      </div>
      <div className="day-stage">
        {DAY.map((d, i) => (
          <figure key={d.slug} data-pos={(i - at + DAY.length) % DAY.length} aria-hidden={i !== at} onClick={() => i !== at && pick(i)}>
            <LookPicture dark={`/screens/looks/${d.img}-dark.webp`} light={`/screens/looks/${d.img}-light.webp`} width={640} height={1385} alt={`${d.app} on a phone, with demo data`} />
          </figure>
        ))}
      </div>
    </section>
  );
}
