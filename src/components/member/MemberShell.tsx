"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Bell, Globe, Home, LayoutGrid, Lock, LogOut, Menu, MessageSquare, Settings, Shield, Trophy, Video, X } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { DashboardGideon } from "@/components/DashboardGideon";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Foot } from "./Foot";
import { News, Toast, type NewsItem } from "./News";
import { Bot, Logo } from "./pictures";

export interface Person { name: string; handle: string | null; avatar: string | null; admin: boolean; pass: boolean }

const PLACES = [
  { href: "/dashboard", name: "Home", Icon: Home },
  { href: "/dashboard/store", name: "Apps", Icon: LayoutGrid },
  { href: "/dev-journey", name: "Dev Journey", Icon: Video },
  { href: "/community-chat", name: "Chat with Dave", Icon: MessageSquare, needsPass: true },
  { href: "/leaderboard", name: "Leaderboard", Icon: Trophy },
];
const PHONE = "(max-width: 767px)";

/** The menu and everything around a member page. It stays in place while the pages change. */
export function MemberShell({ person, news, children }: { person: Person; news: NewsItem[]; children: ReactNode }) {
  const router = useRouter(), path = usePathname(), query = useSearchParams().toString();
  const [open, setOpen] = useState<"menu" | "news" | "gideon" | null>(null);
  const [going, setGoing] = useState("");
  const opener = useRef<HTMLElement | null>(null), bar = useRef<HTMLElement>(null), body = useRef<HTMLDivElement>(null), shut = useRef<HTMLButtonElement>(null);

  const show = (what: "menu" | "news" | "gideon") => (e: MouseEvent<HTMLElement>) => { opener.current = e.currentTarget; setOpen(open === what ? null : what); };
  // The bar can't take the cursor while the menu covers it, so that ends first.
  const close = () => { setOpen(null); if (bar.current) bar.current.inert = false; opener.current?.focus(); };

  // The page that was asked for is here. On a computer Gideon can stay open next to it.
  useEffect(() => {
    setGoing("");
    setOpen((now) => (now === "gideon" && !matchMedia(PHONE).matches ? now : null));
  }, [path, query]);

  useEffect(() => {
    const menu = open === "menu";
    if (bar.current) bar.current.inert = menu;
    if (body.current) body.current.inert = menu;
    if (!open) return;
    if (menu) shut.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    const phone = matchMedia(PHONE), turned = () => setOpen(null); // The menu is always there on a wide screen.
    // Gideon stays open next to the page on a computer, so people can follow the answer.
    const outside = (e: PointerEvent) => { if (!menu && (open === "news" || phone.matches) && !(e.target as Element).closest(".m-panel, [aria-expanded]")) setOpen(null); };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    phone.addEventListener("change", turned);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", outside); phone.removeEventListener("change", turned); };
  }, [open]);

  // The way back can be pressed before the page is there, and then nothing changes that would say so.
  useEffect(() => {
    if (!going) return;
    const still = () => setGoing(""), late = setTimeout(still, 15_000);
    window.addEventListener("popstate", still);
    return () => { clearTimeout(late); window.removeEventListener("popstate", still); };
  }, [going]);

  // Pages are made for each visit, so a link can take a moment: say at once that it was pressed.
  const pressed = (e: MouseEvent) => {
    const a = (e.target as Element).closest("a");
    if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.origin !== location.origin) return;
    if (a.pathname + a.search !== location.pathname + location.search) setGoing(a.pathname);
    else if (open !== "gideon" || matchMedia(PHONE).matches) setOpen(null);
  };

  const signOut = async () => {
    if (isSupabaseConfigured()) {
      const { createBrowserSupabase } = await import("@/lib/supabase/client");
      await createBrowserSupabase().auth.signOut();
    }
    router.push("/");
    router.refresh();
  };

  const place = (href: string, name: string, Icon: typeof Home, locked = false) => (
    <Link key={href} href={href} className="m-item" data-going={going === href ? "" : undefined} aria-current={path === href || (href !== "/dashboard" && href !== "/" && path.startsWith(href + "/")) ? "page" : undefined}>
      <Icon aria-hidden="true" />{name}{locked && <><Lock className="m-lock" aria-hidden="true" /><span className="sr-only">(opens with a Dev Pass)</span></>}
    </Link>
  );
  const unread = open === "news" ? 0 : news.filter((n) => !n.read).length;
  const bell = (
    <button type="button" className="m-tool" onClick={show("news")} aria-expanded={open === "news"} aria-label={unread ? `Notifications, ${unread} new` : "Notifications"}>
      <Bell aria-hidden="true" />{unread > 0 && <span className="m-new" aria-hidden="true">{unread > 9 ? "9+" : unread}</span>}
    </button>
  );

  return (
    <div className="m" data-open={open ?? undefined} data-going={going ? "" : undefined} onClickCapture={pressed}>
      <header className="m-bar" ref={bar}>
        <button type="button" className="m-open" onClick={show("menu")} aria-expanded={open === "menu"} aria-controls="m-menu"><Menu aria-hidden="true" />Menu</button>
        <Link href="/dashboard" className="m-brand" aria-label="VOID OS, home"><Logo /><span>VOID OS</span></Link>
        {bell}
        <button type="button" className="m-tool" onClick={show("gideon")} aria-expanded={open === "gideon"} aria-label="Ask Gideon"><Bot /></button>
      </header>

      <div className="m-cover" onClick={close} />
      <nav id="m-menu" className="m-menu" aria-label="Menu">
        <div className="m-head">
          <Link href="/dashboard" className="m-brand" aria-label="VOID OS, home"><Logo /><span>VOID OS</span></Link>
          <span className="m-only-wide">{bell}</span>
          <button type="button" ref={shut} className="m-tool m-only-phone" onClick={close} aria-label="Close the menu"><X aria-hidden="true" /></button>
        </div>
        {PLACES.map((p) => place(p.href, p.name, p.Icon, p.needsPass && !person.pass))}
        <div className="m-rest">
          <button type="button" className="m-item m-only-wide" onClick={show("gideon")} aria-expanded={open === "gideon"}><Bot />Ask Gideon</button>
          {place("/dashboard/settings", "Settings", Settings)}
          {person.admin && place("/admin", "Admin", Shield)}
          {place("/", "Public site", Globe)}
          <button type="button" className="m-item" onClick={signOut}><LogOut aria-hidden="true" />Sign out</button>
          <Link href={person.handle ? `/u/${person.handle}` : "/dashboard/settings#profile"} className="m-you">
            <Avatar name={person.name} src={person.avatar} handle={person.handle} size={34} className="shrink-0" />
            <span><b>{person.name}</b><small>{person.handle ? `@${person.handle}` : "Choose a @handle"}</small></span>
          </Link>
        </div>
      </nav>

      <div className="m-body" ref={body}>
        <main id="main-content" className="m-main">{children}</main>
        <Foot />
      </div>

      {open === "news" ? <News items={news} onClose={close} /> : <Toast items={news} />}
      <DashboardGideon open={open === "gideon"} onClose={close} />
    </div>
  );
}
