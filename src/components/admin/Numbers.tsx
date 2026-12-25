"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { ArrowDown, ArrowUp, Download, Minus } from "lucide-react";
import { stepText, type Step } from "@/lib/periods";
import { csv, saveFile } from "@/lib/save-file";
import { BUTTON, CARD } from "./parts";

export const METRICS = { visitors: "Visitors", views: "Page views", joined: "Joined the waitlist", accounts: "New accounts" } as const;
export type Metric = keyof typeof METRICS;
export type Count = Record<Metric, number>;
export interface Slot extends Count { at: string; before: (Count & { at: string }) | null }

const figure = (n: number) => n >= 100_000 ? n.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 1 }) : n.toLocaleString("en-US");

/** How a number moved. Percent only where there is enough to count, so 1 to 2 isn't "100% more". */
function Change({ now, before }: { now: number; before: number }) {
  const more = now - before, Icon = more > 0 ? ArrowUp : more < 0 ? ArrowDown : Minus;
  const by = Math.min(now, before) >= 20 ? `${Math.round((Math.abs(more) / before) * 100)}%` : figure(Math.abs(more));
  return (
    <span className={"mt-2 flex items-center gap-1 text-xs " + (more > 0 ? "text-emerald-300" : more < 0 ? "text-amber-300" : "text-zinc-400")}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />{more ? `${by} ${more > 0 ? "more" : "fewer"}` : "Same as before"}
    </span>
  );
}

/** Round numbers for the lines behind the chart. */
function scale(highest: number) {
  for (let size = 1; ; size *= 10) for (const by of [1, 2, 5]) if (by * size * 4 >= highest) return { by: by * size, lines: Math.max(1, Math.ceil(highest / (by * size))) };
}

function Chart({ slots, metric, step, open, starts, ends, beforeName }: Pick<Props, "slots" | "step" | "open" | "starts" | "ends" | "beforeName"> & { metric: Metric }) {
  const [on, setOn] = useState<number | null>(null);
  const last = slots.length - 1, compare = slots.some((s) => s.before);
  const { by, lines } = scale(Math.max(0, ...slots.flatMap((s) => [s[metric], s.before?.[metric] ?? 0]))), top = by * lines;
  const x = (i: number) => (last ? (i / last) * 100 : 50), y = (n: number) => 100 - (n / top) * 100;
  const lineOf = (of: (s: Slot) => number) => slots.map((s, i) => `${x(i).toFixed(2)},${y(of(s)).toFixed(2)}`);
  const now = lineOf((s) => s[metric]), then = compare ? lineOf((s) => s.before?.[metric] ?? 0) : null;
  const names = [...new Set(last < 1 ? [0] : [0, Math.round(last / 3), Math.round((last * 2) / 3), last])];
  const shown = on === null ? null : slots[Math.min(on, last)], what = METRICS[metric].toLowerCase();
  const name = (s: Slot) => stepText(s.at, step) + (s === slots[0] ? starts : "") + (s === slots[last] ? ends : ""), nameBefore = (s: Slot) => stepText(s.before!.at, step) + (open && s === slots[last] ? " by then" : "");
  const words = (s: Slot) => `${name(s)}: ${figure(s[metric])} ${what}` + (s.before ? `. ${nameBefore(s)}: ${figure(s.before[metric])}` : "");

  const point = (e: PointerEvent<HTMLElement>) => { const box = e.currentTarget.getBoundingClientRect(); setOn(Math.max(0, Math.min(last, Math.round(((e.clientX - box.left) / box.width) * last)))); };
  const key = (e: KeyboardEvent) => {
    const from = on ?? last, to = e.key === "ArrowLeft" ? from - 1 : e.key === "ArrowRight" ? from + 1 : e.key === "Home" ? 0 : e.key === "End" ? last : null;
    if (e.key === "Escape") setOn(null);
    if (to === null) return;
    e.preventDefault();
    setOn(Math.max(0, Math.min(last, to)));
  };

  return (
    <div>
      {compare && (
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-zinc-400">
          <li className="flex items-center gap-2"><span className="h-0.5 w-4 rounded bg-void-purple" aria-hidden="true" />This period</li>
          <li className="flex items-center gap-2"><span className="h-0.5 w-4 rounded bg-zinc-500" aria-hidden="true" />{beforeName}</li>
        </ul>
      )}
      <div className="mt-5 grid grid-cols-[auto_1fr] gap-x-3">
        <div className="relative h-44 text-right text-xs tabular-nums text-zinc-400" aria-hidden="true">
          {/* The longest number makes the room; the others are placed on their lines. */}
          <span className="invisible">{figure(top)}</span>
          {Array.from({ length: lines + 1 }, (_, i) => <span key={i} className="absolute right-0 -translate-y-1/2" style={{ top: `${y(i * by)}%` }}>{figure(i * by)}</span>)}
        </div>
        <div tabIndex={0} role="slider" aria-label={`${METRICS[metric]} per ${step}. The arrow keys go from one ${step} to the next.`} aria-valuemin={0} aria-valuemax={Math.max(last, 0)} aria-valuenow={on ?? last} aria-valuetext={words(slots[Math.min(on ?? last, last)])}
          onPointerMove={point} onPointerDown={point} onPointerLeave={(e) => { if (e.pointerType !== "touch") setOn(null); }} onBlur={() => setOn(null)} onKeyDown={key}
          onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setOn(last); }} className="relative h-44 cursor-crosshair touch-pan-y" data-chart="">
          {Array.from({ length: lines + 1 }, (_, i) => <span key={i} className={"absolute inset-x-0 h-px " + (i ? "bg-white/[0.07]" : "bg-white/20")} style={{ top: `${y(i * by)}%` }} />)}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true" focusable="false">
            {last > 0 && <path d={`M${now.join("L")}L100,100L0,100Z`} className="fill-void-purple" opacity="0.1" />}
            {last > 0 && then && <Line points={then} starts={!!starts} ends={!!ends} className="stroke-zinc-500" />}
            {last > 0 && <Line points={now} starts={!!starts} ends={!!ends} className="stroke-void-purple" />}
          </svg>
          {on !== null && <span className="absolute inset-y-0 w-px bg-zinc-500" style={{ left: `${x(Math.min(on, last))}%` }} />}
          {shown?.before && <Dot x={x(Math.min(on!, last))} y={y(shown.before[metric])} className="bg-zinc-500" />}
          <Dot x={x(on === null ? last : Math.min(on, last))} y={y((shown ?? slots[last])[metric])} className="bg-void-purple" />
          {shown && (
            <div className="pointer-events-none absolute -top-2 z-10 w-max max-w-full rounded-xl border border-zinc-600 bg-void-black px-3 py-2 text-xs text-zinc-300 shadow-xl" style={{ left: `${x(Math.min(on!, last))}%`, transform: `translateX(-${x(Math.min(on!, last))}%)` }} data-tip="">
              <p className="text-zinc-400">{name(shown)}</p>
              <p className="mt-1 flex items-center gap-2"><span className="h-0.5 w-3 shrink-0 rounded bg-void-purple" /><b className="text-sm text-white">{figure(shown[metric])}</b>{what}</p>
              {shown.before && <p className="mt-0.5 flex items-center gap-2"><span className="h-0.5 w-3 shrink-0 rounded bg-zinc-500" /><b className="text-sm text-white">{figure(shown.before[metric])}</b>{nameBefore(shown)}</p>}
            </div>
          )}
        </div>
        <div className="relative col-start-2 mt-2 h-5 text-xs text-zinc-400" aria-hidden="true">
          {names.map((i) => <span key={i} className="absolute whitespace-nowrap" style={{ left: `${x(i)}%`, transform: `translateX(-${last && i % last === 0 ? x(i) : 50}%)` }}>{stepText(slots[i].at, step, true)}</span>)}
        </div>
      </div>
    </div>
  );
}

/** A piece at the end is dashed when its day, week or month isn't there in full, so a drop there means nothing. */
const Line = ({ points, starts, ends, className }: { points: string[]; starts: boolean; ends: boolean; className: string }) => {
  const look = { fill: "none", className, strokeWidth: 2, strokeLinejoin: "round", strokeLinecap: "round", vectorEffect: "non-scaling-stroke" } as const;
  const full = points.slice(starts ? 1 : 0, ends ? -1 : undefined), piece = (two: string[]) => <path d={"M" + two.join("L")} strokeDasharray="2 5" {...look} />;
  return <>{full.length > 1 && <path d={"M" + full.join("L")} {...look} />}{starts && piece(points.slice(0, 2))}{ends && piece(points.slice(-2))}</>;
};

const Dot = ({ x, y, className }: { x: number; y: number; className: string }) => <span aria-hidden="true" className={"absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-void-panel " + className} style={{ left: `${x}%`, top: `${y}%` }} />;

/** `open`: the period isn't over. `starts` and `ends`: words for a first or last step that isn't there in full. `shown`: the numbers that are known for the choice somebody made. */
interface Props { totals: Count; before: Count | null; slots: Slot[]; step: Step; open: boolean; starts: string; ends: string; shown: Metric[]; beforeName: string; file: string }

/** The numbers on top. Pressing one shows it in the chart. */
export function Numbers({ totals, before, slots, step, open, starts, ends, shown, beforeName, file }: Props) {
  const [picked, setPicked] = useState<Metric>("visitors"), metric = shown.includes(picked) ? picked : "visitors";
  return (
    <>
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4" role="group" aria-label="What the chart shows">
        {shown.map((m) => (
          <button key={m} type="button" aria-pressed={m === metric} onClick={() => setPicked(m)} className={"rounded-2xl border bg-void-panel p-4 text-left transition-colors " + (m === metric ? "border-void-purple" : "border-zinc-800 hover:border-zinc-600")}>
            <span className="block text-xs text-zinc-300">{METRICS[m]}</span>
            <span className="mt-1.5 block text-3xl font-black leading-none text-white">{figure(totals[m])}</span>
            {before && <Change now={totals[m]} before={before[m]} />}
          </button>
        ))}
      </div>
      <section className={CARD + " mt-3"}>
        <h2 className="text-base font-bold text-white">{METRICS[metric]} per {step}</h2>
        {slots.length > 0 && <Chart slots={slots} metric={metric} step={step} open={open} starts={starts} ends={ends} beforeName={beforeName} />}
        <details className="mt-4 border-t border-zinc-800 pt-2">
          <summary className="flex min-h-11 cursor-pointer items-center text-sm text-purple-300 hover:text-white">Show as a table</summary>
          <div className="max-h-96 overflow-auto" tabIndex={0} role="region" aria-label="The numbers as a table">
            <table className="w-full text-sm tabular-nums text-zinc-300">
              <thead><tr className="text-left text-xs text-zinc-400"><th scope="col" className="py-2 pr-3 font-normal capitalize">{step}</th>{shown.map((m) => <th key={m} scope="col" className="py-2 pl-3 text-right font-normal">{METRICS[m]}</th>)}</tr></thead>
              <tbody>{[...slots].reverse().map((s) => <tr key={s.at} className="border-t border-zinc-800"><th scope="row" className="py-2 pr-3 text-left font-normal"><span className="whitespace-nowrap">{stepText(s.at, step)}</span>{s === slots[0] && starts}{s === slots.at(-1) && ends}</th>{shown.map((m) => <td key={m} className="py-2 pl-3 text-right">{figure(s[m])}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <button type="button" className={BUTTON + " mt-3"} onClick={() => saveFile(file, csv([[step, ...shown.map((m) => METRICS[m])], ...slots.map((s) => [step === "hour" ? s.at.replace("T", " ") : s.at.slice(0, 10), ...shown.map((m) => s[m])])]))}><Download className="h-4 w-4" aria-hidden="true" />Download these numbers</button>
        </details>
      </section>
    </>
  );
}
