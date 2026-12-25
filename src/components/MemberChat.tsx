"use client";

import { useEffect, useOptimistic, useRef, useState, useTransition, type FormEvent, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { sendMemberMessage } from "@/app/(member)/community-chat/actions";
import { LocalTime } from "@/components/member/LocalTime";

export type ChatMessage = { id: string; message: string; is_admin_reply: boolean; created_at: string };

const SENDING = "sending";

/** A member's private conversation with Dave. The server only sends them their own. */
export function MemberChat({ messages }: { messages: ChatMessage[] }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [sending, start] = useTransition();
  // What they send shows at once, until the page comes back with it.
  const [shown, add] = useOptimistic(messages, (now, message: string) => [...now, { id: SENDING, message, is_admin_reply: false, created_at: "" }]);
  const feed = useRef<HTMLDivElement>(null), form = useRef<HTMLFormElement>(null), last = shown.at(-1)?.id;

  useEffect(() => { feed.current?.scrollTo({ top: feed.current.scrollHeight }); }, [last]);

  // Dave's answer shows up by itself, as long as someone is looking at the page.
  useEffect(() => {
    const look = () => { if (!document.hidden) router.refresh(); };
    const now = setInterval(look, 60_000);
    document.addEventListener("visibilitychange", look);
    return () => { clearInterval(now); document.removeEventListener("visibilitychange", look); };
  }, [router]);

  const send = (e: FormEvent) => {
    e.preventDefault();
    const message = text.trim();
    if (!message || sending) return;
    setText("");
    setError("");
    start(async () => {
      add(message);
      const words = new FormData();
      words.set("message", message);
      const answer = await sendMemberMessage(words).catch(() => ({ ok: false, error: "There is no connection right now. Try again in a moment." }));
      // Whatever goes wrong, what they wrote comes back into the box.
      if (!answer.ok) start(() => { setText((now) => (now ? `${message}\n${now}` : message)); setError(answer.error ?? "That didn't send."); });
    });
  };
  // On a computer Enter sends, and Shift and Enter starts a new line. A phone has a button for each.
  const key = (e: KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && !matchMedia("(pointer: coarse)").matches) { e.preventDefault(); form.current?.requestSubmit(); }
  };

  return (
    <div className="m-chat">
      <div ref={feed} className="m-talk" tabIndex={0} role="log" aria-label="Your conversation with Dave">
        {shown.length === 0 && <p className="m-soft m-auto max-w-[36ch] text-center">Say hi, share an idea or ask Dave anything.</p>}
        {shown.map((m) => (
          <div key={m.id} className={m.is_admin_reply ? "m-says" : "m-says mine"}>
            <span className="sr-only">{m.is_admin_reply ? "Dave: " : "You: "}</span>{m.message}
            <small>{m.id === SENDING ? "Sending…" : <>{m.is_admin_reply && "Dave · "}<LocalTime at={m.created_at} show="time" /></>}</small>
          </div>
        ))}
      </div>
      {error && <p className="m-bad px-3 pt-2" role="alert">{error}</p>}
      <form ref={form} onSubmit={send} className="m-write">
        <textarea className="m-input" rows={1} maxLength={4000} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={key} placeholder="Write to Dave" aria-label="Your message to Dave" />
        <button type="submit" className="m-btn main" disabled={sending || !text.trim()}><Send aria-hidden="true" />Send</button>
      </form>
    </div>
  );
}
