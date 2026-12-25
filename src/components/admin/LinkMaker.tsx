"use client";

import { useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { POSTS } from "@/lib/channels";
import { siteConfig } from "@/lib/site";
import { sourceWord } from "@/lib/visit-source";
import { BUTTON } from "./parts";

// The short address and the one with www are the same site. This is the one that answers without a detour.
const HOST = new URL(siteConfig.url).host.replace(/^voidos\.io$/, "www.voidos.io");

/** A link to the waitlist for each place to post, so the numbers show which one brings people. */
export function LinkMaker() {
  const [word, setWord] = useState<string>(POSTS[0][1]), [said, setSaid] = useState("");
  const field = useRef<HTMLInputElement>(null), link = `https://${HOST}/waitlist` + (sourceWord(word) ? `?from=${sourceWord(word)}` : "");
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setSaid("Copied"); }
    catch { field.current?.select(); setSaid("Press copy on your keyboard"); } // Without permission for the clipboard they can still copy it themselves.
    setTimeout(() => setSaid(""), 2500);
  };
  return (
    <details className="mt-3 border-t border-zinc-800 pt-1">
      <summary className="flex min-h-11 cursor-pointer items-center text-sm text-purple-300 hover:text-white">Make a link for a post</summary>
      <p className="text-xs leading-relaxed text-zinc-400">Use a different link in each place, and you&apos;ll see which one brings people.</p>
      <div role="group" aria-label="Where you'll post it" className="mt-3 flex flex-wrap gap-2">
        {POSTS.map(([name, w]) => <button key={w} type="button" aria-pressed={word === w} onClick={() => setWord(w)} className={"min-h-11 rounded-xl border px-3 text-sm transition-colors " + (word === w ? "border-void-purple bg-violet-700 text-white" : "border-zinc-700 text-zinc-200 hover:border-zinc-500")}>{name}</button>)}
      </div>
      <label className="mt-3 block text-xs text-zinc-400">Or your own word, like the name of a video
        <input value={word} onChange={(e) => setWord(e.target.value)} maxLength={60} autoCapitalize="none" autoComplete="off" spellCheck={false} className="mt-1 block min-h-11 w-full rounded-xl border border-zinc-600 bg-black/60 px-3 text-base text-white" />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        <input ref={field} readOnly value={link} onFocus={(e) => e.currentTarget.select()} aria-label="Your link" className="min-h-11 min-w-0 flex-[1_1_16rem] rounded-xl border border-zinc-800 bg-black/40 px-3 text-sm text-zinc-200" />
        <button type="button" className={BUTTON} onClick={copy}>{said === "Copied" ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}<span aria-live="polite">{said || "Copy link"}</span></button>
      </div>
    </details>
  );
}
