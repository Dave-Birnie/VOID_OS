import React from "react";
import Link from "next/link";

// Real screens of the installed product, with a made-up person's data.
// The numbers come from the product itself: update them when a release changes them.
const STATS = [
  ["5", "apps in the first version"],
  ["533", "exercises, each with a how-to video"],
  ["105", "badges to earn"],
  ["5", "life areas that level up"],
  ["$0", "mandatory monthly VOID OS fee on proposed self-hosted tiers"],
];

const PHONES = [
  ["board", "Battle Board", "25 squares a week, built around the equipment you own."],
  ["brief", "Daily Brief", "Your day in one place: weather, to-dos, prayers and what to do first."],
  ["ops", "Daily Ops", "To-dos by category, with a daily goal and XP for finishing them."],
  ["exercises", "Exercise library", "Pick a muscle and see what you can do with your equipment."],
];

export const Showcase: React.FC = () => (
  <section id="showcase" className="max-w-7xl mx-auto px-4 md:px-6 py-12 font-mono">
    <div className="text-center max-w-2xl mx-auto mb-8">
      <h2 className="text-2xl md:text-3xl font-extrabold text-white">See VOID OS</h2>
      <p className="text-zinc-400 mt-2 text-xs md:text-sm">
        Real development-build screenshots with demo data, shown on mobile. Layout and features may change before release.
      </p>
    </div>

    <dl className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
      {STATS.map(([n, what]) => (
        <div key={what} className="flex flex-col-reverse justify-end rounded-2xl border border-zinc-800 bg-void-card/60 p-4 text-center last:col-span-2 md:last:col-span-1">
          <dt className="text-xs text-zinc-400 mt-1">{what}</dt>
          <dd className="text-3xl font-black text-void-cyan tabular-nums">{n}</dd>
        </div>
      ))}
    </dl>

    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
      {PHONES.map(([file, name, about]) => (
        <figure key={file} className="rounded-2xl border border-zinc-800 overflow-hidden bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/screens/${file}.webp`} width={640} height={1385} loading="lazy" alt={`${name} on a phone`} className="w-full h-auto" />
          <figcaption className="px-4 py-3 text-xs text-zinc-400 border-t border-zinc-800">
            <strong className="block text-white">{name}</strong>
            {about}
            <Link href={"/apps/" + ({ board: "battle-board", brief: "daily-brief", ops: "daily-ops", exercises: "exercise-db" }[file] || "dashboard")} className="block mt-2 text-purple-300 hover:text-white min-h-[32px]">Explore {name} →</Link>
          </figcaption>
        </figure>
      ))}
    </div>
  </section>
);
