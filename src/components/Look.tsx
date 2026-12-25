"use client";

import { useEffect, useSyncExternalStore, type ComponentPropsWithoutRef } from "react";
import { Moon, Sun } from "lucide-react";
import { applyTheme } from "@/lib/theme";

// Dark or light, for the pages everyone can open. What is on stands on <html data-theme>: the script in src/app/layout.tsx puts
// the saved one there before the page is drawn, and src/app/look.css has the colours. Members keep their own theme on the member pages.

export type Look = "dark" | "light";
const PAGE = { dark: "#08070d", light: "#f5f4f8" }; // The page's own background, for the bar of a phone's browser.
const SOON = 700; // How long a press may wait for the pictures.

// Older browsers don't know :has(), which the light colours need. They stay dark.
const read = (): Look => (document.documentElement.dataset.theme === "light" && CSS.supports("selector(:has(*))") ? "light" : "dark");
const listen = (f: () => void) => {
  const watch = new MutationObserver(f);
  watch.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => watch.disconnect();
};
export const useLook = () => useSyncExternalStore<Look>(listen, read, () => "dark");

/** Gets the pictures on screen in the other look, so no phone is empty when the page turns. */
const fetchPictures = (next: Look) =>
  Promise.all([...document.querySelectorAll<HTMLImageElement>("img.only-" + next)].map((picture) => {
    const { top, bottom } = picture.parentElement!.getBoundingClientRect(); // A hidden picture has no place of its own.
    if (bottom < 0 || top > window.innerHeight) return;
    picture.loading = "eager";
    return picture.decode().catch(() => {});
  }));

type Helper = (next: Look) => Promise<unknown> | undefined;
const helpers = new Set<Helper>();
/** For what else has to be ready when the page turns, like the clip that is playing. Returns the way out, for an effect. */
export const beforeTurn = (help: Helper) => { helpers.add(help); return () => { helpers.delete(help); }; };

async function turn(next: Look) {
  if (read() === next) return;
  await Promise.race([Promise.all([fetchPictures(next), ...[...helpers].map((help) => help(next))]), new Promise((done) => setTimeout(done, SOON))]);
  const flip = () => applyTheme(next);
  // Browsers that can let the old page fade into the new one.
  if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return flip();
  document.startViewTransition(flip).ready.catch(() => {});
}

/** The button in the header: a sun when it's dark, a moon when it's light. */
export function LookButton() {
  const look = useLook(), next = look === "light" ? "dark" : "light";
  useEffect(() => {
    const bar = document.querySelector('meta[name="theme-color"]');
    bar?.setAttribute("content", PAGE[look]);
    return () => bar?.setAttribute("content", PAGE.dark); // As the pages without this button expect it.
  }, [look]);
  return (
    <button type="button" className="look-turn" onClick={() => void turn(next)} onPointerEnter={() => void fetchPictures(next)} aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}>
      <Sun className="only-dark" aria-hidden="true" /><Moon className="only-light" aria-hidden="true" />
    </button>
  );
}

/** The switch next to the previews of the apps. It turns the whole page, like the one in the header. */
export function LookSwitch() {
  const look = useLook();
  return (
    <div role="group" aria-label="Dark or light" className="look-pick">
      {([["dark", "Dark", Moon], ["light", "Light", Sun]] as const).map(([id, name, Icon]) => (
        <button key={id} type="button" data-look={id} aria-pressed={look === id} onClick={() => void turn(id)} onPointerEnter={() => void fetchPictures(id)}><Icon aria-hidden="true" />{name}</button>
      ))}
    </div>
  );
}

/** A picture of the app that is dark or light with the page. */
export function LookPicture({ dark, light, alt, className = "", ...rest }: { dark: string; light: string; alt: string } & Omit<ComponentPropsWithoutRef<"img">, "src" | "alt">) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...rest} src={dark} alt={alt} loading="lazy" className={"only-dark " + className} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...rest} src={light} alt={alt} loading="lazy" className={"only-light " + className} />
    </>
  );
}
