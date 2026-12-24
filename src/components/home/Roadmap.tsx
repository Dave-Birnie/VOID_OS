"use client";

import Link from "next/link";
import { useMotion } from "./useMotion";
import { ALL_APPS, FIRST_LAUNCH, NEXT_APPS, tierPrice as price } from "@/lib/campaign";
import { PRODUCT_FEATURES, ROADMAP_STAGES } from "@/lib/marketingCatalog";

const FIRST = PRODUCT_FEATURES.filter((f) => f.status === "First release planned");
const STOPS = [
  { when: `Goal: ${FIRST_LAUNCH}, if funded`, title: "Version one: Early Bird and Builder", text: "The dashboard, Gideon and your first five apps, plus the exercise library as a bonus.", tiers: [price("Early Bird"), price("Builder")], apps: FIRST },
  { when: "Goal: March to May 2027", title: "Seven more apps roll out", text: "Food, workouts, goals, journaling and sermons, a few at a time, once each one is tested.", tiers: [price("Full")], apps: ROADMAP_STAGES[0].features },
  { when: `Goal: by the ${ALL_APPS}`, title: "All 20 apps", text: "Money, ideas, focus, habits and your second brain. Premium gets each app early.", tiers: [price("Complete"), price("Premium")], apps: ROADMAP_STAGES[1].features },
];

/** What comes out when, and which tier has it. */
export function Roadmap({ link = true }: { link?: boolean }) {
  const { ref, seen, reduced } = useMotion<HTMLElement>(0.2);
  return (
    <section ref={ref} id="roadmap" className={"road" + (seen || reduced ? " seen" : "")}>
      <h2>What comes out, <span>and when.</span></h2>
      <p className="road-lead">{NEXT_APPS} You buy it once and install it on your own hosting, with two years of updates.</p>
      <ol>
        {STOPS.map((s, n) => (
          <li key={s.when} style={{ "--n": n } as React.CSSProperties}>
            <i className="road-dot" aria-hidden="true" />
            <p className="road-when">{s.when}</p>
            <h3>{s.title}</h3>
            <p className="road-text">{s.text}</p>
            <ul>{s.apps.map((f, i) => <li key={f.slug} style={{ "--i": i } as React.CSSProperties}><Link href={"/apps/" + f.slug}>{f.name}</Link></li>)}</ul>
            <p className="road-tiers">{s.tiers.map((t) => <b key={t}>{t}</b>)}</p>
          </li>
        ))}
      </ol>
      <p className="road-foot">{link && <Link href="/kickstarter#reward-tiers" className="go">Compare the tiers</Link>}<span>These are goals, not final dates and prices. The Kickstarter page will have the final ones.</span></p>
    </section>
  );
}
