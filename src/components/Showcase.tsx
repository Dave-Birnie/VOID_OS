"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";
import { useMotion } from "@/components/home/useMotion";
import type { Demo } from "@/lib/demos";
import "./showcase.css";

export interface ShownApp { slug: string; name: string; label: string; ai: string; demo: Demo; icon?: ReactNode }

// One clip plays at a time on a page. Pause holds, on every page, until somebody presses Play again.
type Stage = object;
interface Plan { auto: boolean; once: Stage | null; lead: Stage | null; seen: readonly Stage[] }
const START: Plan = { auto: true, once: null, lead: null, seen: [] };
let plan = START;
const ears = new Set<() => void>();
const set = (next: Partial<Plan>) => { plan = { ...plan, ...next }; ears.forEach((f) => f()); };
const listen = (f: () => void) => { ears.add(f); return () => { ears.delete(f); }; };
/** Whose turn it is: the clip somebody pressed, else the first one on screen. */
const turn = (p: Plan) => p.once ?? (!p.auto ? null : p.lead && p.seen.includes(p.lead) ? p.lead : p.seen[0] ?? null);

let refused = false; // The browser won't start a clip by itself, like an iPhone in low power mode.
/** Nothing starts by itself for people who asked for less motion or less data. They get the still picture and a Play button. */
const calm = () => refused || window.matchMedia("(prefers-reduced-motion: reduce)").matches || Boolean((navigator as { connection?: { saveData?: boolean } }).connection?.saveData);

const LABEL = { problem: "The problem", do: "In VOID OS", get: "The result" } as const;
const NOTE = "Real recording of a test build, with sample data. No sound.";

/** Screen recordings of one or more apps on a phone, with their steps as text. With more than one, they play in turn. */
export function Showcase({ apps, id, flip = false, children, after }: { apps: readonly ShownApp[]; id?: string; flip?: boolean; children: ReactNode; after?: ReactNode }) {
  const { ref, inView, reduced } = useMotion<HTMLDivElement>(0.5);
  const [me] = useState<Stage>(() => ({}));
  const now = useSyncExternalStore(listen, () => plan, () => START);
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(apps.length === 1); // Stay with this app: somebody chose it, or there is only one.
  const [face, setFace] = useState(-1); // The film on show, or -1 for the still picture.
  const [step, setStep] = useState(-1);
  const films = useRef<(HTMLVideoElement | null)[]>([null, null]); // Two, so the next clip is ready before the last one goes.
  const front = useRef(-1), begun = useRef(-1), from = useRef(0), reading = useRef(false), bar = useRef<HTMLElement>(null);
  const many = apps.length > 1, app = apps[at];
  const running = inView && turn(now) === me && (!reduced || now.once === me);
  const idle = !running && (!now.auto || now.once !== null);

  const show = (n: number) => { front.current = n; setFace(n); };
  const still = () => { begun.current = -1; show(-1); setStep(-1); };
  /** The film that has this app's clip. If none has, the one that isn't on show gets it. */
  const reel = (slug: string) => {
    const has = films.current.findIndex((f) => f?.dataset.slug === slug);
    if (has >= 0) return has;
    const n = front.current === 0 ? 1 : 0, film = films.current[n]!;
    film.dataset.slug = slug;
    film.preload = "auto";
    film.src = `/demos/${slug}.mp4`;
    return n;
  };
  const play = () => set(calm() ? { once: me } : { auto: true, once: null, lead: me });
  const giveUp = () => { refused = true; still(); set({ auto: false, once: null }); };

  useEffect(() => { if (calm()) set({ auto: false }); }, []);
  useEffect(() => {
    if (!inView) return;
    set({ seen: [...plan.seen, me] });
    return () => set({ seen: plan.seen.filter((s) => s !== me), once: plan.once === me ? null : plan.once });
  }, [inView, me]);

  useEffect(() => {
    const fresh = begun.current !== at;
    if (!running) {
      films.current.forEach((f) => f?.pause());
      if (fresh) still();
      return;
    }
    const n = reel(app.slug), film = films.current[n]!;
    films.current[1 - n]?.pause();
    if (fresh) { film.currentTime = from.current; from.current = 0; begun.current = at; }
    let gone = false;
    film.muted = true;
    film.play().then(() => { if (!gone) show(n); }, (e: DOMException) => { if (!gone && e.name === "NotAllowedError") giveUp(); });
    return () => { gone = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, at]);

  const tick = (film: HTMLVideoElement) => {
    if (film.dataset.slug !== app.slug) return;
    const t = film.currentTime, { steps, seconds } = app.demo;
    setStep(steps.reduce((last, s, n) => (t >= s[0] - 0.05 ? n : last), 0));
    bar.current?.style.setProperty("transform", `scaleX(${Math.min(1, t / seconds)})`);
    if (!held && !now.once && seconds - t < 4) reel(apps[(at + 1) % apps.length].slug);
  };
  /** A clip didn't load. The next try starts from scratch. */
  const failed = (film: HTMLVideoElement) => {
    const mine = film.dataset.slug === app.slug;
    delete film.dataset.slug;
    if (mine) giveUp();
  };
  const ended = (film: HTMLVideoElement) => {
    if (film.dataset.slug !== app.slug) return;
    if (now.once === me) { still(); set({ once: null }); }
    else if (held || reading.current) { film.currentTime = 0; void film.play().catch(() => {}); }
    else setAt((n) => (n + 1) % apps.length);
  };
  /** Somebody chose an app, or one of its steps. */
  const go = (n: number, s?: number) => {
    const t = s === undefined ? 0 : apps[n].demo.steps[s][0], film = films.current.find((f) => f?.dataset.slug === apps[n].slug);
    setHeld(true);
    if (n === at && running && film) film.currentTime = t;
    else {
      from.current = t;
      begun.current = -1;
      setAt(n);
      if (s === undefined && calm()) { still(); set({ once: null }); } else play();
    }
    ref.current?.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" });
  };
  const toggle = () => { if (running) set({ auto: false, once: null }); else play(); };

  return (
    <section id={id} className={"show" + (flip ? " show-flip" : "") + (many ? " show-many" : "")}>
      <div className="show-head">{children}</div>
      {many && <ul className="show-apps">{apps.map((a, n) => <li key={a.slug}><button type="button" aria-pressed={n === at} onClick={() => go(n)}>{a.icon}{a.name}</button></li>)}</ul>}
      <div className="show-stage">
        <div ref={ref} className="show-phone" onClick={toggle}>
          <div className="show-glass">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={app.slug} src={`/demos/${app.slug}.webp`} width={800} height={1200} loading="lazy" decoding="async" alt={`${app.name} on a phone, with sample data`} />
            {[0, 1].map((n) => (
              <video key={n} ref={(film) => { films.current[n] = film; }} className={face === n ? "on" : ""} muted playsInline preload="none" disablePictureInPicture disableRemotePlayback aria-hidden="true" tabIndex={-1}
                onTimeUpdate={(e) => tick(e.currentTarget)} onEnded={(e) => ended(e.currentTarget)} onError={(e) => failed(e.currentTarget)} />
            ))}
            {idle && <span className="show-play" aria-hidden="true"><i><Play /></i></span>}
          </div>
        </div>
        <div className="show-bar" aria-hidden="true"><i ref={bar} /></div>
        <div className="show-ctl">
          <button type="button" onClick={toggle} aria-label={`${running ? "Pause" : "Play"} the ${app.name} demo`}>{running ? <><Pause aria-hidden="true" />Pause</> : <><Play aria-hidden="true" />Play</>}</button>
          <p>{app.demo.staged ?? NOTE}</p>
        </div>
      </div>
      <div className="show-more" onPointerEnter={() => { reading.current = true; }} onPointerLeave={() => { reading.current = false; }} onFocus={() => setHeld(true)}>
        {apps.map((a, n) => (
          <div key={a.slug} className={n === at ? "on" : ""}>
            {many && <h3>{a.name}<small>{a.label}</small></h3>}
            <ol className={n === at && step >= 0 ? "live" : ""}>
              {a.demo.steps.map(([, kind, text], s) => (
                <li key={text} className={n === at && s === step ? "on" : ""}>
                  <button type="button" onClick={() => go(n, s)}><b>{s > 0 && a.demo.steps[s - 1][1] === kind ? "Then" : LABEL[kind]}</b><span>{text}</span></button>
                </li>
              ))}
            </ol>
            {many && <p className="show-tags"><span className="test">In testing</span><span>{a.ai}</span><Link href={"/apps/" + a.slug}>More about {a.name} <ArrowRight aria-hidden="true" /></Link></p>}
          </div>
        ))}
        {after && <div className="show-after">{after}</div>}
      </div>
    </section>
  );
}
