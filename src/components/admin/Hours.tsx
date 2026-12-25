"use client";

import { useState } from "react";
import { CARD } from "./parts";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const PARTS = ["12–3 AM", "3–6 AM", "6–9 AM", "9 AM–12 PM", "12–3 PM", "3–6 PM", "6–9 PM", "9 PM–12 AM"], STARTS = ["12a", "3a", "6a", "9a", "12p", "3p", "6p", "9p"];
// One colour, darker to lighter: the more people, the lighter.
const STEPS = ["bg-white/[0.05]", "bg-[#523aa1]", "bg-[#6c49cb]", "bg-[#8b5cf6]", "bg-[#b49ffb]"];
const ENOUGH = 30; // With fewer visitors the busiest time is chance.

/** On which days and at what time people come. Each visitor counts at the moment they arrived. */
export function Hours({ cells }: { cells: { day: number; part: number; visitors: number }[] }) {
  const [on, setOn] = useState<[number, number] | null>(null), [figures, setFigures] = useState(false);
  const at = (day: number, part: number) => cells.find((c) => c.day === day + 1 && c.part === part)?.visitors ?? 0;
  const most = [...cells].sort((a, b) => b.visitors - a.visitors)[0], enough = cells.reduce((n, c) => n + c.visitors, 0) >= ENOUGH;
  return (
    <section className={CARD}>
      <h2 className="text-base font-bold text-white">When people come</h2>
      {!enough ? <p className="mt-3 text-sm leading-relaxed text-zinc-400">There are too few visitors in this period to see a pattern. Pick a longer one.</p> : (
        <>
          <p className="mt-1 text-xs leading-relaxed text-zinc-400">Busiest: {DAYS[most.day - 1]}s, {PARTS[most.part]}. Toronto time.</p>
          <table className="mt-3 w-full table-fixed border-separate border-spacing-0.5 text-xs text-zinc-400" onPointerLeave={() => setOn(null)}>
            <caption className="sr-only">Visitors for each day of the week and time of the day</caption>
            <thead><tr><td className="w-9" />{STARTS.map((s, i) => <th key={s} scope="col" aria-label={PARTS[i]} className="pb-1 text-left font-normal">{s}</th>)}</tr></thead>
            <tbody>
              {DAYS.map((day, d) => (
                <tr key={day}>
                  <th scope="row" className="text-left font-normal"><span aria-hidden="true">{day.slice(0, 3)}</span><span className="sr-only">{day}</span></th>
                  {PARTS.map((part, p) => {
                    const n = at(d, p), step = n ? Math.ceil((n / most.visitors) * 4) : 0;
                    return (
                      <td key={part} onPointerEnter={() => setOn([d, p])} onClick={() => setOn([d, p])} className={`relative h-8 rounded text-center tabular-nums ${STEPS[step]} ${on?.[0] === d && on[1] === p ? "outline outline-2 outline-white" : ""}`}>
                        <span className={figures ? (step > 2 ? "text-black" : "text-white") : "sr-only"}>{n}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-3 flex min-h-11 flex-wrap items-center justify-between gap-x-4 text-xs text-zinc-400">
            <span>{on ? <><b className="text-sm text-white">{at(...on)}</b> on {DAYS[on[0]]}s, {PARTS[on[1]]}</> : <span className="flex items-center gap-1" aria-hidden="true">Fewer {STEPS.map((s) => <span key={s} className={"h-3 w-3 rounded-sm " + s} />)} More</span>}</span>
            <button type="button" aria-pressed={figures} onClick={() => setFigures(!figures)} className="min-h-11 text-sm text-purple-300 hover:text-white">{figures ? "Hide the numbers" : "Show the numbers"}</button>
          </div>
        </>
      )}
    </section>
  );
}
