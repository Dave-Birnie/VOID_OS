"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { Globe, LayoutDashboard, LayoutGrid, LogOut, Menu, X, type LucideIcon } from "lucide-react";
import { Logo } from "@/components/member/pictures";
import { useGoing, useSignOut } from "@/components/menu";
import { placesWith, type Numbers } from "./places";

const WIDE = "(min-width: 1024px)"; // Tailwind's "lg", where the menu is always there.
const ITEM = "group relative flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm text-zinc-300 transition-colors hover:bg-white/5 hover:text-white lg:min-h-9 " +
  "aria-[current=page]:bg-gradient-to-r aria-[current=page]:from-purple-500/25 aria-[current=page]:to-purple-500/5 aria-[current=page]:font-bold aria-[current=page]:text-white " +
  "aria-[current=page]:before:absolute aria-[current=page]:before:inset-y-2.5 aria-[current=page]:before:left-0 aria-[current=page]:before:w-1 aria-[current=page]:before:rounded-full aria-[current=page]:before:bg-void-purple";
const ICON = "h-[18px] w-[18px] shrink-0 text-zinc-400 transition-colors group-hover:text-purple-300 group-aria-[current=page]:text-purple-300";
const TOOL = "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-zinc-300 hover:bg-white/5 hover:text-white";

const Renew = createContext<(numbers: Numbers) => void>(() => {});
/** The menu stays when the pages change, so every page brings its numbers along. */
export function MenuNumbers({ numbers }: { numbers: Numbers }) {
  const renew = useContext(Renew);
  useEffect(() => renew(numbers), [renew, numbers]);
  return null;
}

/** Around every admin page: the menu on the left on a computer, and behind a button in a bar at the top on anything smaller. */
export function AdminShell({ name, numbers, children }: { name: string; numbers: Numbers; children: ReactNode }) {
  const [open, setOpen] = useState(false), [now, renew] = useState(numbers);
  const opener = useRef<HTMLButtonElement>(null), shut = useRef<HTMLButtonElement>(null), page = useRef<HTMLElement>(null);
  const mayLeave = () => !page.current?.querySelector("[data-unsaved]") || confirm("Leave this page? What you wrote here isn't saved yet.");
  const { path, here, going, pressed } = useGoing(mayLeave), signOut = useSignOut(), leaving = going !== "" && going !== path;

  // The bar can't take the cursor while the menu covers it, so that ends first.
  const close = () => { flushSync(() => setOpen(false)); opener.current?.focus(); };
  useEffect(() => setOpen(false), [here]);
  useEffect(() => {
    if (!open) return;
    shut.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); }, wide = matchMedia(WIDE), turned = () => setOpen(false);
    document.addEventListener("keydown", key);
    wide.addEventListener("change", turned);
    return () => { document.removeEventListener("keydown", key); wide.removeEventListener("change", turned); };
  }, [open]);

  const item = (href: string, text: string, Icon: LucideIcon, more?: ReactNode) => (
    <li key={href}>
      <Link href={href} aria-current={path === href ? "page" : undefined} className={ITEM + (leaving && going === href ? " opacity-60" : "")}><Icon className={ICON} aria-hidden="true" />{text}{more}</Link>
    </li>
  );
  const brand = <Link href="/admin" aria-label="VOID OS Admin, overview" className="flex min-h-11 items-center gap-2.5 rounded-xl px-2 text-sm font-bold tracking-wider text-white [&_svg]:h-7 [&_svg]:w-7"><Logo />VOID OS<span className="rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[11px] tracking-normal text-amber-300">Admin</span></Link>;

  return (
    <div onClickCapture={(e) => { if (pressed(e) === false) setOpen(false); }} className="min-h-screen bg-void-black font-mono text-slate-100 lg:pl-64">
      {going && <div aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left animate-going bg-void-purple" />}
      <header inert={open} className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b border-zinc-800 bg-void-dark px-2 lg:hidden">
        <button ref={opener} type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="admin-menu" className="inline-flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-sm font-bold text-white hover:bg-white/5">
          <Menu className="h-5 w-5" aria-hidden="true" />Menu{!!now.waiting && <><span aria-hidden="true" className="h-2 w-2 rounded-full bg-void-pink" /><span className="sr-only">, {now.waiting} to answer in the inbox</span></>}
        </button>
        {brand}
      </header>

      <div onClick={close} className={"fixed inset-0 z-40 touch-none bg-black/60 lg:hidden" + (open ? "" : " hidden")} />
      <nav id="admin-menu" aria-label="Admin" className={"fixed inset-y-0 left-0 z-50 flex w-64 flex-col overflow-y-auto overscroll-contain border-r border-zinc-800 bg-void-dark p-3 duration-200 lg:visible lg:translate-x-0 " + (open ? "translate-x-0 shadow-2xl transition-transform" : "invisible -translate-x-full transition-[transform,visibility]")}>
        <div className="mb-3 flex items-center justify-between">
          {brand}
          <button ref={shut} type="button" onClick={close} aria-label="Close the menu" className={TOOL + " lg:hidden"}><X className="h-5 w-5" aria-hidden="true" /></button>
        </div>
        <ul>{item("/admin", "Overview", LayoutDashboard)}</ul>
        {placesWith(now).map(({ group, places }) => (
          <div key={group} className="mt-4">
            <p id={"menu-" + group} className="px-3 pb-1 text-[11px] font-bold uppercase tracking-widest text-zinc-400">{group}</p>
            <ul aria-labelledby={"menu-" + group}>
              {places.map((p) => item(p.href, p.name, p.Icon, p.figure !== null && (
                <><span aria-hidden="true" className={"ml-auto text-xs tabular-nums " + (p.todo ? "min-w-5 rounded-full bg-pink-600 px-1.5 py-0.5 text-center font-bold text-snow" : "text-zinc-400")}>{p.figure.toLocaleString("en-US")}</span><span className="sr-only">, {p.figure} {p.says}</span></>
              )))}
            </ul>
          </div>
        ))}
        <ul className="mt-auto pt-4 before:mb-2 before:block before:border-t before:border-zinc-800">
          {item("/dashboard", "Member area", LayoutGrid)}
          {item("/", "Public site", Globe)}
          <li><button type="button" onClick={() => { if (mayLeave()) signOut(); }} className={ITEM}><LogOut className={ICON} aria-hidden="true" />Sign out<span className="ml-auto min-w-0 truncate text-xs text-zinc-400">{name}</span></button></li>
        </ul>
      </nav>

      <Renew value={renew}>
        <main id="main-content" ref={page} inert={open} className={"mx-auto max-w-5xl px-4 pb-16 pt-20 transition-opacity duration-200 md:px-8 lg:pt-10" + (leaving ? " opacity-60 delay-200" : "")}>{children}</main>
      </Renew>
    </div>
  );
}
