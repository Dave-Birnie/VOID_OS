// Single source of truth for the VOID OS app catalog and dashboard widgets.
// Every app is a "coming soon" placeholder until its real build ships. Users
// can rename any app for themselves — the `name` here is only the default
// (overrides live in profiles.app_settings.app_names).

export type AppStatus = "live" | "coming";

// The five life areas. The App Store can show one at a time.
export const LIFE_AREAS = [
  { id: "mind", label: "Mind" },
  { id: "health", label: "Health" },
  { id: "vocation", label: "Vocation" },
  { id: "faith", label: "Faith" },
  { id: "discipline", label: "Discipline" },
] as const;

export type LifeArea = (typeof LIFE_AREAS)[number]["id"];

export interface CatalogApp {
  id: string; // matches user_apps.app_id
  name: string; // default display name (user-renamable)
  abbr: string;
  tagline: string;
  description: string;
  href: string | null;
  status: AppStatus;
  category: string;
  areas: LifeArea[]; // the first is what the app is mostly about
  stat?: "spiritual" | "love" | "work" | "focus" | "mind" | "strength"; // Life Stat it feeds
}

export const APP_CATALOG: CatalogApp[] = [
  {
    id: "daily_ops",
    name: "Daily Ops",
    abbr: "DO",
    tagline: "Your daily command center.",
    description: "Plan the day, run your task list, and rack up XP as you clear it. Every app plugs into Daily Ops.",
    href: null,
    status: "coming",
    category: "Core",
    areas: ["discipline", "vocation"],
    stat: "work",
  },
  {
    id: "battle_board",
    name: "Battle Board",
    abbr: "BB",
    tagline: "Gamified progress grid.",
    description: "A bingo-style board of goals and habits. Clear lines, earn rewards, and turn the grind into a game.",
    href: null,
    status: "coming",
    category: "Gamification",
    areas: ["health", "discipline"],
    stat: "strength",
  },
  {
    id: "the_campaign",
    name: "The Campaign",
    abbr: "TC",
    tagline: "Your 90-day offensive.",
    description: "The 12-week execution sprint — set the mission, score every week, and push hard to the deadline.",
    href: null,
    status: "coming",
    category: "Goals",
    areas: ["discipline", "vocation"],
    stat: "work",
  },
  {
    id: "north_star",
    name: "North Star",
    abbr: "NS",
    tagline: "Architect your goals.",
    description: "Break your guiding goal into layers and milestones, then push them down into daily action.",
    href: null,
    status: "coming",
    category: "Goals",
    areas: ["discipline", "mind"],
    stat: "focus",
  },
  {
    id: "habit_forge",
    name: "Habit Forge",
    abbr: "HF",
    tagline: "Small habits that get stronger.",
    description: "Tick off small habits and watch them grow from Spark to Forged. One missed day never ruins them.",
    href: null,
    status: "coming",
    category: "Habits",
    areas: ["discipline", "health"],
    stat: "strength",
  },
  {
    id: "field_base",
    name: "Field Base",
    abbr: "FB",
    tagline: "Work ops & Kanban.",
    description: "An interactive Kanban board for work tasks and projects — move cards, track lanes, ship.",
    href: null,
    status: "coming",
    category: "Productivity",
    areas: ["vocation", "discipline"],
    stat: "work",
  },
  {
    id: "the_bunker",
    name: "Therapy Vault",
    abbr: "TV",
    tagline: "A locked notebook for therapy.",
    description: "Session notes, what to bring up next time, and what helps on a hard day. Your own AI can turn the notes you tick into one page for your therapist. It opens with your password.",
    href: null,
    status: "coming",
    category: "Wellness",
    areas: ["mind"],
    stat: "mind",
  },
  {
    id: "mess_hall",
    name: "Mess Hall",
    abbr: "MH",
    tagline: "Fuel & recipes.",
    description: "Store recipes and plan meals. Keep the fuel dialed in so the mission never stalls.",
    href: null,
    status: "coming",
    category: "Life",
    areas: ["health"],
    stat: "strength",
  },
  {
    id: "quest_log",
    name: "Quest Log",
    abbr: "QL",
    tagline: "Tasks as quests.",
    description: "A clean task list with a gamified twist — accept quests, complete them, bank the XP.",
    href: null,
    status: "coming",
    category: "Productivity",
    areas: ["discipline", "vocation"],
    stat: "work",
  },
  {
    id: "word_and_spirit",
    name: "Word & Spirit",
    abbr: "WS",
    tagline: "Scripture & devotion.",
    description: "Daily reading, verse tracking, and reflection to keep your spiritual stat strong.",
    href: null,
    status: "coming",
    category: "Faith",
    areas: ["faith", "mind"],
    stat: "spiritual",
  },
  {
    id: "sermon_library",
    name: "Sermon Library",
    abbr: "SL",
    tagline: "Remember what you heard.",
    description: "Keep every sermon: the main points, the passages, and what you want to do about it this week.",
    href: null,
    status: "coming",
    category: "Faith",
    areas: ["faith", "mind"],
    stat: "spiritual",
  },
  {
    id: "focus",
    name: "Pomodoro Timer",
    abbr: "PT",
    tagline: "One thing at a time.",
    description: "Work on one thing for 25 minutes, take a break, and earn XP for every full round.",
    href: null,
    status: "coming",
    category: "Productivity",
    areas: ["mind", "vocation"],
    stat: "focus",
  },
  {
    id: "idea_generator",
    name: "Idea Generator",
    abbr: "IG",
    tagline: "Six ideas at a time.",
    description: "Say what you need ideas for, a business, a video or a gift, and get six, each with a small first step.",
    href: null,
    status: "coming",
    category: "Ideation",
    areas: ["mind", "vocation"],
    stat: "mind",
  },
  {
    id: "brainstorm",
    name: "Brainstorm",
    abbr: "BS",
    tagline: "From rough idea to plan.",
    description: "Take a rough concept to a real plan with Gideon. Auto-saved, auto-titled, exportable.",
    href: null,
    status: "coming",
    category: "Ideation",
    areas: ["mind", "vocation"],
    stat: "mind",
  },
  {
    id: "debrief",
    name: "Debrief",
    abbr: "DB",
    tagline: "Daily after-action.",
    description: "End-of-day reflection — wins, hiccups, and lessons — streak-tracked with a weekly review.",
    href: null,
    status: "coming",
    category: "Reflection",
    areas: ["mind", "discipline"],
    stat: "mind",
  },
  {
    id: "command_brief",
    name: "Command Brief",
    abbr: "CB",
    tagline: "Your AI morning brief.",
    description: "Gideon pulls from all your active apps into one sharp morning briefing. Start the day informed.",
    href: null,
    status: "coming",
    category: "Intel",
    areas: ["discipline", "mind"],
    stat: "focus",
  },
  {
    id: "money_ops",
    name: "Money Ops",
    abbr: "MO",
    tagline: "Command your money.",
    description: "Budget, spending, and savings-goal tracking with XP for hitting your targets.",
    href: null,
    status: "coming",
    category: "Finance",
    areas: ["vocation", "discipline"],
    stat: "work",
  },
  {
    id: "horizon",
    name: "Horizon",
    abbr: "HZ",
    tagline: "Vision & affirmations.",
    description: "A vision board of goals, images, and affirmations to keep your eyes on where you're headed.",
    href: null,
    status: "coming",
    category: "Vision",
    areas: ["faith", "mind"],
    stat: "spiritual",
  },
];

export function getApp(id: string): CatalogApp | undefined {
  return APP_CATALOG.find((a) => a.id === id);
}

// Apps in one life area, the ones that are mostly about it first. No area means all of them.
export function appsInArea(area?: LifeArea): CatalogApp[] {
  if (!area) return APP_CATALOG;
  const main = (a: CatalogApp) => (a.areas[0] === area ? 0 : 1);
  return APP_CATALOG.filter((a) => a.areas.includes(area)).sort((a, b) => main(a) - main(b));
}

// Resolve an app's display name, honoring a user's custom rename.
export function appName(id: string, overrides?: Record<string, string> | null): string {
  const custom = overrides?.[id]?.trim();
  return custom || getApp(id)?.name || id;
}

// ── Widgets ───────────────────────────────────────────────────────

export interface WidgetDef {
  id: string;
  appId: string; // "platform" = always available, not tied to an installed app
  name: string;
  description: string;
}

export const WIDGETS: WidgetDef[] = [
  {
    id: "today_view",
    appId: "platform",
    name: "Today View",
    description: "Your day at a glance — an inspiration and your snapshot for the day.",
  },
  {
    id: "life_stats",
    appId: "platform",
    name: "Life Stats",
    description: "Your six life areas — Spiritual, Love, Work, Focus, Mind, Strength — leveled up by your apps.",
  },
];

export function getWidget(id: string): WidgetDef | undefined {
  return WIDGETS.find((w) => w.id === id);
}
