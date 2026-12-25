"use client";

import { useEffect, useState } from "react";
import { PRODUCT_NUMBERS } from "@/lib/numbers";
import { useMotion } from "./useMotion";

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
      {PRODUCT_NUMBERS.map((s) => { const before = "before" in s ? s.before : ""; return <div key={s.what}><dt>{s.what}</dt><dd aria-label={before + s.n.toLocaleString("en-CA")}>{before}<Count to={s.n} run={seen && !reduced} /></dd></div>; })}
    </dl>
  );
}
