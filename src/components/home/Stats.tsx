"use client";

import { useEffect, useState } from "react";
import { useMotion } from "./useMotion";

// The product's own numbers: update them when a release changes them.
const STATS = [
  { n: 20, what: "apps planned" },
  { n: 1261, what: "exercises" },
  { n: 105, what: "badges in the first version" },
  { n: 5, what: "life areas that level up" },
  { n: 0, before: "$", what: "monthly VOID OS fee" },
];

function Count({ to, run }: { to: number; run: boolean }) {
  const [n, setN] = useState(to);
  useEffect(() => {
    if (!run) return;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / 1100, 1);
      setN(Math.round((1 - Math.pow(1 - p, 3)) * to));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run, to]);
  return <>{n.toLocaleString("en-CA")}</>;
}

export function Stats() {
  const { ref, seen, reduced } = useMotion<HTMLDListElement>(0.4);
  return (
    <dl ref={ref} className="stats">
      {STATS.map((s) => <div key={s.what}><dt>{s.what}</dt><dd aria-label={`${s.before ?? ""}${s.n.toLocaleString("en-CA")}`}>{s.before}<Count to={s.n} run={seen && !reduced} /></dd></div>)}
    </dl>
  );
}
