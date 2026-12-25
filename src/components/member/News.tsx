"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { markAllNotificationsRead } from "@/app/(member)/dashboard/notification-actions";
import { LocalTime } from "./LocalTime";

export type NewsItem = { id: string; title: string; body: string | null; link: string | null; read: boolean; created_at: string };

/** A message opens what it is about, when it says where that is. */
function Item({ item, isNew, children }: { item: NewsItem; isNew?: boolean; children: ReactNode }) {
  const look = isNew ? "new" : undefined;
  if (item.link && /^\/(?![\\/])/.test(item.link)) return <Link href={item.link} className={look}>{children}</Link>;
  if (item.link && /^https?:\/\//i.test(item.link)) return <a href={item.link} target="_blank" rel="noopener noreferrer" className={look}>{children}</a>;
  return <div className={look}>{children}</div>;
}

/** The list behind the bell. Opening it counts as reading it; what was new stays marked until it is closed. */
export function News({ items, onClose }: { items: NewsItem[]; onClose: () => void }) {
  const title = useRef<HTMLHeadingElement>(null);
  const [fresh] = useState(() => new Set(items.filter((n) => !n.read).map((n) => n.id)));

  useEffect(() => { title.current?.focus(); }, []);
  useEffect(() => { if (fresh.size) markAllNotificationsRead().catch(() => {}); }, [fresh]);

  return (
    <section className="m-panel news" role="dialog" aria-label="Notifications">
      <div className="m-panelhead">
        <h2 tabIndex={-1} ref={title}>Notifications</h2>
        <button type="button" className="m-tool" onClick={onClose} aria-label="Close notifications"><X aria-hidden="true" /></button>
      </div>
      {items.length === 0 ? <p className="m-soft p-5 text-center">Nothing yet. News from Dave shows up here.</p> : (
        <ul className="m-list">
          {items.map((n) => (
            <li key={n.id}>
              <Item item={n} isNew={fresh.has(n.id)}>
                <b className="block text-[.95rem]">{n.title}{fresh.has(n.id) && <span className="sr-only"> (new)</span>}</b>
                {n.body && <span className="m-soft block text-[.9rem]">{n.body}</span>}
                <span className="m-soft m-small"><LocalTime at={n.created_at} show="ago" /></span>
              </Item>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** The newest unread message, shown once on each device. */
export function Toast({ items }: { items: NewsItem[] }) {
  const newest = items.find((n) => !n.read);
  const [shown, setShown] = useState<NewsItem | null>(null);

  useEffect(() => {
    if (!newest) return setShown(null);
    let seen: string[] = [];
    try {
      const kept = JSON.parse(localStorage.getItem("void_os_toasted") || "[]");
      if (Array.isArray(kept)) seen = kept;
      if (seen.includes(newest.id)) return;
      localStorage.setItem("void_os_toasted", JSON.stringify([newest.id, ...seen].slice(0, 50)));
    } catch {
      return; // Nothing can be remembered here, and it shouldn't come back on every page.
    }
    setShown(newest);
    const away = setTimeout(() => setShown(null), 9000);
    return () => clearTimeout(away);
    // The same message stays the same one when the list is loaded again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newest?.id]);

  if (!shown) return null;
  return (
    <div className="m-toast" role="status">
      <Item item={shown}>
        <b className="block">{shown.title}</b>
        {shown.body && <span className="m-soft block text-[.9rem]">{shown.body}</span>}
      </Item>
      <button type="button" className="m-tool" onClick={() => setShown(null)} aria-label="Close this message"><X aria-hidden="true" /></button>
    </div>
  );
}
