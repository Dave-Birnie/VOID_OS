"use client";

import { useTransition, type MouseEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";

/** Around everything that a choice changes: the old numbers stay, dimmed, until the new ones are there. */
export function Frame({ children }: { children: ReactNode }) {
  const router = useRouter(), [busy, start] = useTransition();
  const pick = (e: MouseEvent) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>("a[data-pick]");
    if (!link || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    start(() => router.push(link.getAttribute("href")!, { scroll: false }));
  };
  return <div onClick={pick} aria-busy={busy} className={"transition-opacity duration-200" + (busy ? " opacity-50" : "")}>{children}</div>;
}
