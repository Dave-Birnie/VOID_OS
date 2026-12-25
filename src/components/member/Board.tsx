"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Check, Eye, EyeOff, GripVertical, LayoutGrid, RotateCcw } from "lucide-react";
import { saveBoard } from "@/app/(member)/dashboard/widget-actions";

export interface BoardItem { id: string; name: string; wide?: boolean; node: ReactNode }

/** Home: a greeting, and boxes that people can put in their own order or hide. Every change is saved by itself. */
export function Board({ head, under, items, saved }: { head: ReactNode; under?: ReactNode; items: BoardItem[]; saved?: { order: string[]; hidden: string[] } }) {
  const usual = items.map((i) => i.id);
  const [order, setOrder] = useState(saved?.order ?? []);
  const [hidden, setHidden] = useState(saved?.hidden ?? []);
  const [editing, setEditing] = useState(false);
  const [moving, setMoving] = useState("");
  const waiting = useRef<{ timer: ReturnType<typeof setTimeout>; now: () => void } | null>(null);
  const dragged = useRef<string[] | null>(null); // The order while a box is dragged, also when it isn't drawn yet.

  // A box that is new since they last changed something goes where it usually is.
  const all = order.filter((id) => usual.includes(id));
  usual.forEach((id, i) => { if (!all.includes(id)) all.splice(i, 0, id); });
  const shown = editing ? all : all.filter((id) => !hidden.includes(id));

  const flush = () => { if (waiting.current) { clearTimeout(waiting.current.timer); waiting.current.now(); } };
  // A few presses in a row are saved together, and leaving the page doesn't lose them.
  const keep = (nextOrder: string[], nextHidden: string[]) => {
    setOrder(nextOrder); setHidden(nextHidden);
    if (waiting.current) clearTimeout(waiting.current.timer);
    const now = () => { waiting.current = null; void saveBoard(nextOrder, nextHidden); };
    waiting.current = { now, timer: setTimeout(now, 600) };
  };
  useEffect(() => flush, []);

  const swap = (id: string, by: 1 | -1) => { const next = [...all], i = next.indexOf(id); [next[i], next[i + by]] = [next[i + by], next[i]]; keep(next, hidden); };
  const over = (id: string, on: string) => { const from = dragged.current ?? all, next = from.filter((x) => x !== id); next.splice(from.indexOf(on), 0, id); dragged.current = next; setOrder(next); };

  return (
    <>
      <div className="m-top home">
        <div>{head}</div>
        {!editing && <button type="button" className="m-btn" onClick={() => setEditing(true)} aria-label="Edit layout" title="Edit layout"><LayoutGrid aria-hidden="true" /><span>Edit layout</span></button>}
      </div>
      {under}
      {editing && (
        <div className="m-boardtools">
          <p>Move a box with the arrows, or hide it with the eye. It&apos;s saved by itself.</p>
          <button type="button" className="m-btn" onClick={() => keep([], [])}><RotateCcw aria-hidden="true" />Start over</button>
          <button type="button" className="m-btn main" onClick={() => { flush(); setEditing(false); }}><Check aria-hidden="true" />Done</button>
        </div>
      )}
      <div className="m-board">
        {shown.map((id) => {
          const item = items.find((i) => i.id === id)!, off = hidden.includes(id), at = all.indexOf(id);
          return (
            <div key={id} className={`m-slot${item.wide ? " wide" : ""}${editing ? " editing" : ""}${off ? " off" : ""}${moving === id ? " moving" : ""}`}
              onDragOver={(e) => { if (moving) e.preventDefault(); }} onDragEnter={() => { if (moving && moving !== id) over(moving, id); }}>
              {editing && (
                <div className="m-slottools" draggable
                  onDragStart={(e) => { setMoving(id); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", item.name); }}
                  onDragEnd={() => { setMoving(""); if (dragged.current) keep(dragged.current, hidden); dragged.current = null; }}>
                  <span className="m-tool m-grip" aria-hidden="true"><GripVertical /></span>
                  <b className={off ? "m-soft" : undefined}>{item.name}{off && " (hidden)"}</b>
                  <button type="button" className="m-tool" disabled={at === 0} onClick={() => swap(id, -1)} aria-label={`Move ${item.name} up`}><ArrowUp aria-hidden="true" /></button>
                  <button type="button" className="m-tool" disabled={at === all.length - 1} onClick={() => swap(id, 1)} aria-label={`Move ${item.name} down`}><ArrowDown aria-hidden="true" /></button>
                  <button type="button" className="m-tool" onClick={() => keep(all, off ? hidden.filter((x) => x !== id) : [...hidden, id])} aria-label={`${off ? "Show" : "Hide"} ${item.name}`}>{off ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}</button>
                </div>
              )}
              {item.node}
            </div>
          );
        })}
      </div>
      {shown.length === 0 && <p className="m-empty">Every box is hidden. Press “Edit layout” to bring some back.</p>}
    </>
  );
}
