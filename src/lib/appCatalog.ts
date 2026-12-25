// The apps a member can pick. Names, texts and stages come from the public list (src/lib/marketingCatalog.ts), so the
// member area never says something else than the rest of the site. Nothing runs here: a pick says which apps someone
// is looking forward to.
import { PACKAGES, type ProductFeature } from "@/lib/marketingCatalog";
import { FIRST_LAUNCH, tierPrice } from "@/lib/campaign";

export const LIFE_AREAS = [
  { id: "mind", label: "Mind" },
  { id: "health", label: "Health" },
  { id: "vocation", label: "Vocation" },
  { id: "faith", label: "Faith" },
  { id: "discipline", label: "Discipline" },
] as const;

export type LifeArea = (typeof LIFE_AREAS)[number]["id"];

// What is saved for a pick (user_apps.app_id), and the app's life areas in VOID OS, the main one first.
// Never change an id: people's picks hang on it, also where the app has another name by now.
const SAVED: Record<string, { id: string; areas: LifeArea[] }> = {
  "daily-ops": { id: "daily_ops", areas: ["discipline", "vocation", "faith"] },
  "field-base": { id: "field_base", areas: ["vocation", "discipline"] },
  "battle-board": { id: "battle_board", areas: ["health", "discipline"] },
  "exercise-db": { id: "exercise_db", areas: ["health"] },
  "word-and-spirit": { id: "word_and_spirit", areas: ["faith", "mind"] },
  "daily-brief": { id: "command_brief", areas: ["discipline", "faith"] },
  "nutrition-tracker": { id: "nutrition_tracker", areas: ["health", "discipline"] },
  "workout-generator": { id: "workout_generator", areas: ["health", "discipline"] },
  "meal-planner": { id: "mess_hall", areas: ["health", "discipline"] },
  cookbook: { id: "cookbook", areas: ["health"] },
  "goal-architecture": { id: "north_star", areas: ["discipline", "mind"] },
  journal: { id: "journal", areas: ["mind"] },
  "sermon-library": { id: "sermon_library", areas: ["faith", "mind"] },
  "the-campaign": { id: "the_campaign", areas: ["discipline", "mind"] },
  "money-tracker": { id: "money_ops", areas: ["vocation", "discipline"] },
  "idea-generator": { id: "idea_generator", areas: ["mind", "vocation"] },
  brainstorm: { id: "brainstorm", areas: ["mind", "vocation"] },
  "pomodoro-timer": { id: "focus", areas: ["discipline", "vocation"] },
  "therapy-vault": { id: "the_bunker", areas: ["mind"] },
  "habit-forge": { id: "habit_forge", areas: ["discipline", "health"] },
  "second-brain": { id: "second_brain", areas: ["mind", "vocation"] },
};

/** When the apps come out and the smallest package that has them, in the order of the roadmap. */
export const STAGES = [
  { title: "Version one", goal: `Goal: ${FIRST_LAUNCH}, if funded`, tier: "Builder" },
  { title: "Seven more apps", goal: "Goal: March to May 2027", tier: "Full" },
  { title: "The last eight apps", goal: "Goal: June and July 2027", tier: "Complete" },
] as const;

export interface CatalogApp {
  id: string; // user_apps.app_id
  slug: string; // its page is /apps/<slug>
  name: string;
  label: string;
  pillar: ProductFeature["pillar"];
  areas: LifeArea[];
  stage: number; // in STAGES
  bonus: boolean; // comes with version one, but isn't one of the 20 apps
}

export const APP_CATALOG: CatalogApp[] = PACKAGES.flatMap((pack, stage) =>
  pack.features.filter((f) => f.status !== "Core feature").map((f) => ({ ...SAVED[f.slug], slug: f.slug, name: f.name, label: f.label, pillar: f.pillar, stage, bonus: f.slug === "exercise-db" }))
);

export const getApp = (id: string) => APP_CATALOG.find((a) => a.id === id);

/** What to call an app that isn't on the list, from its id: quest_log is Quest Log. */
const nameFrom = (id: string) => id.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

/**
 * What someone picked: the apps on the list, in the order of the roadmap, and the ones that could be picked before and
 * aren't on it now. Whoever picked one of those still sees it, and can take it off.
 */
export function picks(ids: Set<string>) {
  return { apps: APP_CATALOG.filter((a) => ids.has(a.id)), gone: [...ids].filter((id) => !getApp(id)).map((id) => ({ id, name: nameFrom(id) })) };
}

/** The app's name, or what this member calls it. */
export const appName = (app: { id: string; name: string }, own?: Record<string, string> | null) => own?.[app.id]?.trim() || app.name;

/** The smallest package that has all of these apps, with its price. */
export const packageFor = (apps: CatalogApp[]) => (apps.length ? tierPrice(STAGES[Math.max(...apps.map((a) => a.stage))].tier) : null);
