"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/config";

// What the members' menu and the admin's menu have in common.

/**
 * Pages are made for each visit, so a link can take a moment. `going` says at once which page was asked for, until it is here.
 * `pressed` belongs on the frame around the links, as onClickCapture. It answers true for a link to another page, false for
 * one to the page that's open, and null when there is nothing to wait for. `mayLeave` is asked before another page opens.
 */
export function useGoing(mayLeave?: () => boolean) {
  const path = usePathname(), here = `${path}?${useSearchParams()}`;
  const [going, setGoing] = useState("");
  useEffect(() => setGoing(""), [here]);

  // The way back can be pressed before the page is there, and then nothing changes that would say so.
  useEffect(() => {
    if (!going) return;
    const still = () => setGoing(""), late = setTimeout(still, 15_000);
    window.addEventListener("popstate", still);
    return () => { clearTimeout(late); window.removeEventListener("popstate", still); };
  }, [going]);

  const pressed = (e: MouseEvent) => {
    const a = (e.target as Element).closest("a");
    if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.origin !== location.origin) return null;
    if (a.pathname !== location.pathname && mayLeave && !mayLeave()) {
      e.preventDefault();
      e.stopPropagation();
      return null;
    }
    const other = a.pathname + a.search !== location.pathname + location.search;
    if (other) setGoing(a.pathname);
    return other;
  };
  return { path, here, going, pressed };
}

/** Ends the session and opens the public site. */
export function useSignOut() {
  const router = useRouter();
  return async () => {
    if (isSupabaseConfigured()) {
      const { createBrowserSupabase } = await import("@/lib/supabase/client");
      await createBrowserSupabase().auth.signOut();
    }
    router.push("/");
    router.refresh();
  };
}
