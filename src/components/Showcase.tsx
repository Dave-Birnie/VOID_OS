"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";
import { beforeTurn, LookPicture, LookSwitch, useLook, type Look } from "@/components/Look";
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

/** The clip's name in public/demos. The light one is a recording of its own, so its steps start at slightly other times. */
const clipOf = (slug: string, look: Look) => (look === "light" ? "light/" : "") + slug;
const timesOf = (demo: Demo, look: Look) => (look === "light" ? demo.light : { seconds: demo.seconds, at: demo.steps.map((s) => s[0]) });
/** The same moment in the other look's clip: the same step, and as far into it. */
const sameMoment = (t: number, demo: Demo, was: Look, is: Look) => {
  const a = timesOf(demo, was), b = timesOf(demo, is), n = a.at.reduce((last, s, i) => (t >= s ? i : last), 0);
  return b.at[n] + ((t - a.at[n]) / ((a.at[n + 1] ?? a.seconds) - a.at[n])) * ((b.at[n + 1] ?? b.seconds) - b.at[n]);
};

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
  const front = useRef(-1), begun = useRef(""), from = useRef(0), reading = useRef(false), bar = useRef<HTMLElement>(null);
  const many = apps.length > 1, app = apps[at];
  const look = useLook(), other = look === "light" ? "dark" : "light", clip = clipOf(app.slug, look), twin = clipOf(app.slug, other);
  const running = inView && turn(now) === me && (!reduced || now.once === me);
  const idle = !running && (!now.auto || now.once !== null);

  const show = (n: number) => { front.current = n; setFace(n); };
  const still = () => { begun.current = ""; show(-1); setStep(-1); };
  const has = (name: string) => films.current.findIndex((f) => f?.dataset.clip === name);
  /** The film that has this clip. If none has, the one that isn't on show gets it. */
  const reel = (name: string) => {
    if (has(name) >= 0) return has(name);
    const n = front.current === 0 ? 1 : 0, film = films.current[n]!;
    film.dataset.clip = name;
    film.preload = "auto";
    film.src = `/demos/${name}.mp4`;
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
    const fresh = begun.current !== clip, turned = begun.current === twin;
    // The page turned dark or light in the middle of a clip. The other one goes on from there, or waits there when this one waits.
    if (turned) from.current = sameMoment(films.current[has(twin)]?.currentTime ?? 0, app.demo, other, look);
    const wait = !running && turned && inView && front.current >= 0;
    if (!running && !wait) {
      films.current.forEach((f) => f?.pause());
      if (fresh) still();
      return;
    }
    const n = reel(clip), film = films.current[n]!;
    films.current[1 - n]?.pause();
    if (fresh) { film.currentTime = from.current; from.current = 0; begun.current = clip; }
    let gone = false;
    film.muted = true;
    film.play().then(() => { if (gone) return; if (wait) film.pause(); show(n); }, (e: DOMException) => { if (gone) return; if (wait) still(); else if (e.name === "NotAllowedError") giveUp(); });
    return () => { gone = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, clip]);
  // Its twin starts out of sight before the page turns, so the phone turns together with the page.
  useEffect(() => beforeTurn((next) => {
    const shown = films.current[has(clip)];
    if (!inView || front.current < 0 || !shown) return;
    const film = films.current[reel(twin)]!;
    film.currentTime = sameMoment(shown.currentTime, app.demo, look, next);
    film.muted = true;
    return film.play().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [clip, inView]);

  const tick = (film: HTMLVideoElement) => {
    if (film.dataset.clip !== clip || begun.current !== clip) return;
    const t = film.currentTime, { at: starts, seconds } = timesOf(app.demo, look);
    setStep(starts.reduce((last, s, n) => (t >= s - 0.05 ? n : last), 0));
    bar.current?.style.setProperty("transform", `scaleX(${Math.min(1, t / seconds)})`);
    if (!held && !now.once && seconds - t < 4) reel(clipOf(apps[(at + 1) % apps.length].slug, look));
  };
  /** A clip didn't load. The next try starts from scratch. */
  const failed = (film: HTMLVideoElement) => {
    const mine = film.dataset.clip === clip;
    delete film.dataset.clip;
    if (mine) giveUp();
  };
  const ended = (film: HTMLVideoElement) => {
    if (film.dataset.clip !== clip) return;
    if (now.once === me) { still(); set({ once: null }); }
    else if (held || reading.current) { film.currentTime = 0; void film.play().catch(() => {}); }
    else setAt((n) => (n + 1) % apps.length);
  };
  /** Somebody chose an app, or one of its steps. */
  const go = (n: number, s?: number) => {
    const t = s === undefined ? 0 : timesOf(apps[n].demo, look).at[s], film = films.current[has(clipOf(apps[n].slug, look))];
    setHeld(true);
    if (n === at && running && film) film.currentTime = t;
    else {
      from.current = t;
      begun.current = "";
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
            <LookPicture key={app.slug} dark={`/demos/${app.slug}.webp`} light={`/demos/light/${app.slug}.webp`} width={800} height={1200} decoding="async" alt={`${app.name} on a phone, with sample data`} />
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
          <LookSwitch />
        </div>
        <p className="show-note">{app.demo.staged ?? NOTE}</p>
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
