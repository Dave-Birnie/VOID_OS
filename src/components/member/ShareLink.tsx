"use client";

import { useRef, useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { useOnDevice } from "./LocalTime";

/** The invite link, with a button to copy it and, on phones, one that opens the phone's own way of sending things. */
export function ShareLink({ link }: { link: string }) {
  const [copied, setCopied] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const canShare = useOnDevice() && "share" in navigator;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied("Copied");
    } catch {
      field.current?.select(); // Without permission for the clipboard they can still copy it themselves.
      setCopied("Press copy on your keyboard");
    }
    setTimeout(() => setCopied(""), 2500);
  };

  return (
    <div className="m-row">
      <input ref={field} readOnly value={link} onFocus={(e) => e.currentTarget.select()} className="m-input flex-[1_1_290px]" aria-label="Your invite link" />
      <button type="button" className="m-btn main wide" onClick={copy}>{copied === "Copied" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}<span aria-live="polite">{copied || "Copy"}</span></button>
      {canShare && <button type="button" className="m-btn wide" onClick={() => navigator.share({ title: "VOID OS", url: link }).catch(() => {})}><Share2 aria-hidden="true" />Share</button>}
    </div>
  );
}
