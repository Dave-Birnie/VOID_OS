"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};
/** False on the server and for the very first drawing, then true. The server doesn't know what time it is for the reader. */
export const useOnDevice = () => useSyncExternalStore(never, () => true, () => false);

const EN = "en-US", MINUTE = 60_000, HOUR = 60 * MINUTE;
const day = (at: Date, now: Date) => at.toLocaleDateString(EN, { month: "short", day: "numeric", year: at.getFullYear() === now.getFullYear() ? undefined : "numeric" });

function words(at: Date, show: "day" | "ago" | "time"): string {
  const now = new Date(), past = now.getTime() - at.getTime(), today = at.toDateString() === now.toDateString();
  if (show === "time") return (today ? "" : day(at, now) + ", ") + at.toLocaleTimeString(EN, { hour: "numeric", minute: "2-digit" });
  if (show === "day") return day(at, now);
  if (past < MINUTE) return "Just now";
  if (past < HOUR) return `${Math.floor(past / MINUTE)} min ago`;
  if (past < 24 * HOUR) return Math.floor(past / HOUR) === 1 ? "1 hour ago" : `${Math.floor(past / HOUR)} hours ago`;
  return day(at, now);
}

/** A moment in the reader's own time zone. */
export function LocalTime({ at, show = "day" }: { at: string; show?: "day" | "ago" | "time" }) {
  const here = useOnDevice(), when = new Date(at);
  if (Number.isNaN(when.getTime())) return null;
  return (
    <time dateTime={at} title={here ? when.toLocaleString(EN, { dateStyle: "medium", timeStyle: "short" }) : undefined}>
      {here ? words(when, show) : when.toLocaleDateString(EN, { month: "short", day: "numeric", timeZone: "UTC" })}
    </time>
  );
}

/** Today's date and a greeting, by the reader's clock. */
export function Greeting({ name }: { name: string }) {
  const here = useOnDevice(), now = new Date(), hour = now.getHours();
  return (
    <>
      <p className="m-day">{here && now.toLocaleDateString(EN, { weekday: "long", month: "long", day: "numeric" })}</p>
      <h1>{here ? (hour < 5 ? "Good evening" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening") : "Welcome back"}, {name}</h1>
    </>
  );
}
