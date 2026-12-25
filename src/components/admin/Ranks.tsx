"use client";

import { useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { CARD, Pick } from "./parts";

/** `to` narrows everything on the page down to this row, or takes that back when it is `on`. The first value draws the bar. */
export interface Row { name: string; title?: string; to?: string; on?: boolean; values: number[] }
export interface List { tab: string; first: string; columns: string[]; rows: Row[]; empty: string }
const SHORT = 7;

/** What people did most, the biggest first. With more than one list, there are tabs. */
export function Ranks({ title, about, lists, children }: { title: string; about?: string; lists: List[]; children?: ReactNode }) {
  const [tab, setTab] = useState(0), [all, setAll] = useState(false), list = lists[tab];
  const most = Math.max(1, ...list.rows.map((r) => r.values[0])), rows = all ? list.rows : list.rows.slice(0, SHORT);
  return (
    <section className={CARD}>
      <h2 className="text-base font-bold text-white">{title}</h2>
      {about && <p className="mt-1 text-xs leading-relaxed text-zinc-400">{about}</p>}
      {lists.length > 1 && (
        <div role="group" aria-label={title} className="mt-3 flex gap-1 rounded-xl border border-zinc-800 bg-black/40 p-1">
          {lists.map((l, i) => <button key={l.tab} type="button" aria-pressed={i === tab} onClick={() => { setTab(i); setAll(false); }} className={"min-h-10 flex-1 rounded-lg px-2 text-xs font-bold transition-colors " + (i === tab ? "bg-violet-700 text-white" : "text-zinc-300 hover:text-white")}>{l.tab}</button>)}
        </div>
      )}
      {list.rows.length === 0 ? <p className="mt-4 text-sm text-zinc-400">{list.empty}</p> : (
        <table className="mt-3 w-full table-fixed text-sm">
          <thead><tr className="text-xs text-zinc-400"><th scope="col" className="pb-1 text-left font-normal">{list.first}</th>{list.columns.map((c) => <th key={c} scope="col" className="w-[4.75rem] pb-1 text-right font-normal">{c}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => {
              const name = (
                <>
                  <span className="flex min-w-0 items-center gap-1.5"><span className="truncate">{r.name}</span>{r.on && <X className="h-3.5 w-3.5 shrink-0" aria-label="Take this choice back" />}</span>
                  <span className="mt-1.5 block h-1 rounded-r bg-void-purple" style={{ width: `${(r.values[0] / most) * 100}%` }} aria-hidden="true" />
                </>
              );
              const cell = "block min-h-11 py-2 text-left ";
              return (
                <tr key={r.title ?? r.name} className="border-t border-zinc-800/70 align-top">
                  <th scope="row" className="font-normal text-zinc-200">{r.to ? <Pick to={r.to} on={r.on} title={r.title ?? r.name} className={cell + (r.on ? "font-bold text-white" : "hover:text-white")}>{name}</Pick> : <span className={cell} title={r.title}>{name}</span>}</th>
                  {r.values.map((v, i) => <td key={i} className={"py-2 text-right tabular-nums " + (v ? "text-white" : "text-zinc-400")}>{v.toLocaleString("en-US")}</td>)}
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      {list.rows.length > SHORT && <button type="button" onClick={() => setAll(!all)} className="mt-1 min-h-11 text-sm text-purple-300 hover:text-white">{all ? "Show fewer" : `Show all ${list.rows.length}`}</button>}
      {children}
    </section>
  );
}
