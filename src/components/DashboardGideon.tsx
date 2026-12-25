"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Send, X } from "lucide-react";
import { Bot } from "@/components/member/pictures";
import { ASKS, answer, type Answer } from "@/lib/memberGideon";

type Message = Answer & { mine?: boolean };

/** Gideon on the member pages: a small panel to ask things in. What people type stays in their browser. */
export function DashboardGideon({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [input, setInput] = useState("");
  const [talk, setTalk] = useState<Message[]>([{ text: "Hi, I'm Gideon. I know my way around these pages. Ask me something, or press a question." }]);
  const feed = useRef<HTMLDivElement>(null), field = useRef<HTMLInputElement>(null), title = useRef<HTMLHeadingElement>(null);

  // On a phone the keyboard would cover half of it, so that waits until someone wants to type.
  useEffect(() => { if (open) (matchMedia("(pointer: coarse)").matches ? title : field).current?.focus(); }, [open]);
  useEffect(() => { feed.current?.scrollTo({ top: feed.current.scrollHeight }); }, [talk, open]);

  const ask = (question: string) => { if (question) setTalk((t) => [...t, { text: question, mine: true }, answer(question)]); };
  const send = (e: FormEvent) => { e.preventDefault(); ask(input.trim()); setInput(""); };

  return (
    <section className="m-panel gideon" role="dialog" aria-label="Gideon" hidden={!open}>
      <div className="m-panelhead">
        <Bot />
        <h2 ref={title} tabIndex={-1}>Gideon</h2>
        <button type="button" className="m-tool" onClick={onClose} aria-label="Close Gideon"><X aria-hidden="true" /></button>
      </div>
      <div ref={feed} className="m-talk" aria-live="polite">
        {talk.map((m, i) => <div key={i} className={m.mine ? "m-says mine" : "m-says"}>{m.text}{m.href && <><br /><Link href={m.href} className="m-link">{m.go}</Link></>}</div>)}
        <div className="m-asks">{ASKS.filter((q) => !talk.some((m) => m.mine && m.text === q)).map((q) => <button key={q} type="button" className="m-chip" onClick={() => ask(q)}>{q}</button>)}</div>
      </div>
      <form onSubmit={send} className="m-write">
        <input ref={field} className="m-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask Gideon" aria-label="Your question for Gideon" autoComplete="off" />
        <button type="submit" className="m-btn main" aria-label="Send"><Send aria-hidden="true" /></button>
      </form>
    </section>
  );
}
