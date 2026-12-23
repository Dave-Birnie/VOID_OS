import React from "react";

// Real screens of the installed product, with a made-up person's data.
// The numbers come from the product itself: update them when a release changes them.
const STATS = [
  ["5", "apps in the first version"],
  ["533", "exercises, each with a how-to video"],
  ["105", "badges to earn"],
  ["5", "life areas that level up"],
  ["$0", "a month to VOID OS"],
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
        Real screens from the version backers install. It runs in your browser, on your computer and your phone.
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

    <figure className="rounded-2xl border border-blue-500/30 overflow-hidden bg-black shadow-2xl">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/screens/dashboard.webp"
        width={1600}
        height={1075}
        loading="lazy"
        alt="The VOID OS dashboard: five life areas with levels and XP, a Brain Dump box, today's to-dos and the Daily Brief"
        className="w-full h-auto"
      />
      <figcaption className="px-5 py-4 text-xs text-zinc-400 border-t border-zinc-800">
        <strong className="text-white">Your dashboard.</strong> Move, resize or remove any part of it. Gideon, your assistant, is always one press away.
      </figcaption>
    </figure>

    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
      {PHONES.map(([file, name, about]) => (
        <figure key={file} className="rounded-2xl border border-zinc-800 overflow-hidden bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/screens/${file}.webp`} width={640} height={1385} loading="lazy" alt={`${name} on a phone`} className="w-full h-auto" />
          <figcaption className="px-4 py-3 text-xs text-zinc-400 border-t border-zinc-800">
            <strong className="block text-white">{name}</strong>
            {about}
          </figcaption>
        </figure>
      ))}
    </div>
  </section>
);
