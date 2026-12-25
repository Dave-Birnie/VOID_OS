"use client";

import { useRef, useState, useTransition } from "react";
import { Check, Copy, Download, Trash2 } from "lucide-react";
import { takeOffWaitlist } from "@/app/admin/waitlist/actions";
import { dayText } from "@/lib/periods";
import { csv, saveFile } from "@/lib/save-file";
import { BUTTON } from "./parts";

/** `joined`: 2026-12-25T15:40 in Toronto. */
export interface Person { email: string; name: string | null; joined: string | null; from: string | null }
const PAGE = 50;

/** The list itself: search it, copy the addresses, keep it as a file (with the column names mailing tools know), take somebody off. */
export function People({ people }: { people: Person[] }) {
  const [words, setWords] = useState(""), [shown, setShown] = useState(PAGE), [copied, setCopied] = useState(""), [said, setSaid] = useState("");
  const [asked, setAsked] = useState<Person | null>(null), [busy, start] = useTransition();
  const ask = useRef<HTMLDialogElement>(null), news = useRef<HTMLParagraphElement>(null);
  const find = words.trim().toLowerCase(), found = find ? people.filter((p) => `${p.name ?? ""} ${p.email} ${p.from ?? ""}`.toLowerCase().includes(find)) : people;

  const copy = async () => {
    try { await navigator.clipboard.writeText(people.map((p) => p.email).join(", ")); setCopied("Copied"); }
    catch { setCopied("Not allowed here"); }
    setTimeout(() => setCopied(""), 2500);
  };
  const takeOff = (p: Person) => start(async () => {
    const gone = await takeOffWaitlist(p.email).catch(() => false);
    ask.current?.close();
    setSaid(gone ? `${p.email} is off the list.` : `${p.email} couldn't be taken off the list. Please try again.`);
    news.current?.focus(); // The button that was pressed is gone.
  });

  if (!people.length) return <p className="mt-6 text-sm text-zinc-400">Nobody has joined yet.</p>;
  return (
    <section aria-label="Everybody on the list" className="mt-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={BUTTON + " flex-1 sm:flex-none"} onClick={copy}>{copied === "Copied" ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}<span aria-live="polite">{copied || "Copy addresses"}</span></button>
        <button type="button" className={BUTTON + " flex-1 sm:flex-none"} onClick={() => saveFile("kickstarter-waitlist.csv", csv([["email", "first_name", "joined", "came_from"], ...people.map((p) => [p.email, p.name, p.joined?.replace("T", " "), p.from])]))}><Download className="h-4 w-4" aria-hidden="true" />Download</button>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-zinc-400">Writing to all of them from your own mailbox? Put the addresses in the BCC field, so nobody sees the others.</p>
      {people.length > 10 && (
        <label className="mt-4 block text-xs text-zinc-400">Search
          <input type="search" value={words} onChange={(e) => { setWords(e.target.value); setShown(PAGE); }} placeholder="Name or address" autoComplete="off" autoCapitalize="none" spellCheck={false} className="mt-1 block min-h-11 w-full rounded-xl border border-zinc-600 bg-black/60 px-3 text-base text-white placeholder:text-zinc-400" />
        </label>
      )}
      <p ref={news} role="status" tabIndex={-1} className="mt-3 text-sm text-emerald-300 outline-none">{said}</p>
      {find && <p className="mt-1 text-sm text-zinc-400">{found.length === 0 ? "Nobody by that name or address." : `${found.length} found`}</p>}

      {found.length > 0 && (
        <table className="mt-3 block w-full text-left text-sm md:table">
          <thead className="sr-only md:not-sr-only md:table-header-group"><tr className="text-xs text-zinc-400">{["Name", "Address", "Joined", "Came from"].map((h) => <th key={h} scope="col" className="pb-2 pr-4 font-normal">{h}</th>)}<th scope="col"><span className="sr-only">Take off the list</span></th></tr></thead>
          <tbody className="block md:table-row-group">
            {found.slice(0, shown).map((p) => (
              <tr key={p.email} className="relative block border-t border-zinc-800 py-3 pr-12 md:table-row md:py-0">
                <td className={"block break-words md:table-cell md:py-2 md:pr-4 " + (p.name ? "font-bold text-white" : "text-zinc-400")}>{p.name || "No name"}</td>
                <td className="block md:table-cell md:py-2 md:pr-4"><a href={"mailto:" + p.email} className="inline-block break-all py-1.5 text-purple-300 hover:text-white">{p.email}</a></td>
                <td className="inline text-xs text-zinc-400 md:table-cell md:whitespace-nowrap md:py-2 md:pr-4 md:text-sm md:text-zinc-300">{p.joined ? dayText(p.joined.slice(0, 10), true) : "Before dates were kept"}</td>
                <td className="inline text-xs text-zinc-400 md:table-cell md:py-2 md:pr-4 md:text-sm md:text-zinc-300">{p.from ? <><span className="md:hidden"> · </span>{p.from}</> : <span className="hidden md:inline">Not known</span>}</td>
                <td className="absolute right-0 top-1.5 md:static md:table-cell md:text-right">
                  <button type="button" aria-label={`Take ${p.email} off the list`} title="Take off the list" onClick={() => { setAsked(p); ask.current?.showModal(); }} className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-zinc-400 transition-colors hover:text-white"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {found.length > shown && <button type="button" className={BUTTON + " mt-4 w-full"} onClick={() => setShown(shown + PAGE)}>Show {Math.min(PAGE, found.length - shown)} more</button>}

      <dialog ref={ask} aria-labelledby="take-off" className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-zinc-700 bg-void-panel p-5 text-slate-100 backdrop:bg-black/70">
        <h2 id="take-off" className="break-words text-lg font-bold text-white">Take {asked?.name || asked?.email} off the list?</h2>
        <p className="mt-2 break-words text-sm leading-relaxed text-zinc-300">{asked?.email} won&apos;t get an email when the Kickstarter opens. You can&apos;t undo this, but they can join again.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" autoFocus className={BUTTON + " flex-1"} onClick={() => ask.current?.close()}>Keep</button>
          <button type="button" disabled={busy} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-red-800 px-4 text-sm font-bold text-white transition-colors hover:bg-red-700 disabled:opacity-50" onClick={() => asked && takeOff(asked)}>{busy ? "One moment…" : "Take off"}</button>
        </div>
      </dialog>
    </section>
  );
}
