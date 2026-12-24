// Public marketing catalog: intentionally separate from member-portal placeholders.
// Status describes the Kickstarter roadmap, not whether a package can be purchased today.
export type Pillar = "Execute" | "Grow" | "Faith" | "Focus" | "Health";
export type ProductStatus = "Core feature" | "First release planned" | "Expected in 2027";
export interface ProductFeature {
  slug: string;
  name: string;
  label: string;
  description: string;
  pillar: Pillar;
  status: ProductStatus;
  ai: "No AI required" | "AI optional" | "AI feature planned";
  highlights: readonly string[];
  connects: readonly string[];
  image?: { src: string; alt: string; portrait?: boolean; width?: number; height?: number };
  optionalImage?: string;
}

export const PILLARS = [
  { name: "Execute", subtitle: "Turn intentions into actions", description: "A personal task list and a work board, connected without being mixed together.", apps: ["daily-ops", "field-base"] },
  { name: "Grow", subtitle: "Make goals measurable", description: "See XP and progress today; connect longer-term goals as the roadmap grows.", apps: ["dashboard", "the-campaign"] },
  { name: "Faith", subtitle: "Make space for what matters", description: "Scripture memory, prayer and reflection, with tools you choose to use.", apps: ["word-and-spirit", "daily-brief", "sermon-library"] },
  { name: "Focus", subtitle: "Clear your mental clutter", description: "Capture the thoughts competing for attention and choose what to act on next.", apps: ["brain-dump", "gideon", "pomodoro-timer"] },
  { name: "Health", subtitle: "Build sustainable habits", description: "Small wins, practical movement and a weekly board designed around consistency.", apps: ["battle-board", "exercise-db"] },
] as const;

const dashboardImage = {
  src: "/screens/dashboard.webp", width: 1600, height: 1075,
  alt: "VOID OS installed dashboard with demo data, life-area levels, Brain Dump, Daily Brief and the Ask Gideon button.",
};

export const PRODUCT_FEATURES: readonly ProductFeature[] = [
  {
    slug: "dashboard", name: "Custom Dashboard", label: "One home for your day", pillar: "Grow", status: "Core feature", ai: "AI optional",
    description: "Build a home screen that suits your life. Keep the widgets you actually use, watch your life-area progress and see your next actions at a glance.",
    highlights: ["Choose and arrange app widgets for your own dashboard.", "Track shared XP and life-area levels across completed actions.", "Keep your most important information in view without opening every app."],
    connects: ["daily-ops", "brain-dump", "battle-board", "gideon"], image: dashboardImage,
  },
  {
    slug: "brain-dump", name: "Brain Dump", label: "Get it out of your head", pillar: "Focus", status: "Core feature", ai: "AI optional",
    description: "Capture several thoughts in one place rather than opening every list. Sort explicit requests into actions, then review what gets saved.",
    highlights: ["Type a list of thoughts or use the built-in talk button.", "Route clear instructions to Daily Ops or Field Base.", "Review suggested actions before anything is saved; optionally add an AI key for more natural requests."],
    connects: ["daily-ops", "field-base", "gideon"], image: { src: "/blog/media/0931c05d-f9b5-4bee-8bb5-088e5644133e", alt: "VOID OS Brain Dump widget with typed example tasks for Daily Ops and Field Base", portrait: true, width: 337, height: 545 }, optionalImage: "/screens/brain-dump.webp",
  },
  {
    slug: "gideon", name: "Gideon", label: "Help across your Life OS", pillar: "Focus", status: "Core feature", ai: "AI optional",
    description: "An integrated assistant for navigating VOID OS and using connected tools. The aim is helpful commands and in-app guidance without requiring a model key for everything.",
    highlights: ["Open tools from the available assistant interface.", "Use the built-in command and help experience where supported.", "Provide your own AI key if you want expanded language understanding; any AI-provider charges are separate."],
    connects: ["brain-dump", "dashboard", "daily-ops"], image: { src: "/blog/media/cc5d6d33-f115-4923-b1c4-a570e10a2a5a", alt: "Gideon built-in help showing example productivity commands and confirmation before changes", portrait: true, width: 395, height: 482 }, optionalImage: "/screens/gideon.webp",
  },
  {
    slug: "daily-ops", name: "Daily Ops", label: "Your daily command center", pillar: "Execute", status: "First release planned", ai: "No AI required",
    description: "Stay on top of personal tasks with clear categories, due dates, priorities and a daily completion goal. Every finished action is a small win.",
    highlights: ["Add and organize tasks by category and due date.", "Switch between list, board, done and stats views.", "See daily progress and earn XP as you complete tasks."],
    connects: ["field-base", "daily-brief", "brain-dump"], image: { src: "/screens/ops.webp", alt: "Daily Ops mobile screen showing a demo task list, priorities, due dates and a daily progress bar.", portrait: true, width: 640, height: 1385 },
  },
  {
    slug: "field-base", name: "Field Base", label: "Your work, in motion", pillar: "Execute", status: "First release planned", ai: "No AI required",
    description: "Keep projects and work tasks on a dedicated board, so your work does not have to spill over into your personal to-do list.",
    highlights: ["Organize projects and tasks in a work-focused board.", "Move cards through stages as work changes.", "Bring starred work tasks into your Daily Focus widget."],
    connects: ["daily-ops", "brain-dump", "daily-brief"], optionalImage: "/screens/field-base.webp",
  },
  {
    slug: "battle-board", name: "Battle Board", label: "Small wins. Big momentum.", pillar: "Health", status: "First release planned", ai: "No AI required",
    description: "Build consistency with a personalized 25-square weekly activity board. Start with approachable habits, movement and recovery, then celebrate the actions you complete.",
    highlights: ["Build a weekly board with activities based on your goals and equipment.", "Learn how a movement is done from the exercise library.", "Earn XP and badges for completed actions, not for weight or calorie targets."],
    connects: ["exercise-db", "dashboard", "daily-brief"], image: { src: "/screens/board.webp", alt: "Battle Board mobile bingo-style grid with 25 health, movement and discipline activities and completed squares.", portrait: true, width: 640, height: 1385 },
  },
  {
    slug: "exercise-db", name: "Exercise DB", label: "Discover movements that fit", pillar: "Health", status: "First release planned", ai: "No AI required",
    description: "Browse a practical exercise library alongside Battle Board. Pick a muscle group, filter by the equipment you have and explore a movement before trying it.",
    highlights: ["Find exercises by muscle group, equipment and level.", "Use how-to videos where available.", "Add your own exercises to the library."],
    connects: ["battle-board", "workout-generator"], image: { src: "/screens/exercises.webp", alt: "Exercise DB mobile screen with a muscle diagram, equipment and exercise filters.", portrait: true, width: 640, height: 1385 },
  },
  {
    slug: "word-and-spirit", name: "Word & Spirit", label: "Scripture, one verse at a time", pillar: "Faith", status: "First release planned", ai: "No AI required",
    description: "Create space for Scripture in your everyday rhythms, with Bible verse memorization, practice and progress tracking.",
    highlights: ["Choose verses to memorize and revisit.", "Practice recall with fill-in-the-blank and word-bank exercises.", "Keep a memory verse on the customizable dashboard."],
    connects: ["daily-brief", "dashboard"], optionalImage: "/screens/word-and-spirit.webp",
  },
  {
    slug: "daily-brief", name: "Daily Brief", label: "A calmer start to your day", pillar: "Focus", status: "First release planned", ai: "AI optional",
    description: "See today's tasks, work priorities, weather, prayers and progress in a single morning overview, rather than jumping between tools.",
    highlights: ["Review your day and an actionable starting point.", "See progress from Daily Ops and Battle Board together.", "Make time for prayer and reflection using the dedicated views."],
    connects: ["daily-ops", "field-base", "word-and-spirit"], image: { src: "/screens/brief.webp", alt: "Daily Brief mobile screen with demo weather, today's overview, completed tasks and prayer and history tabs.", portrait: true, width: 640, height: 1385 },
  },
  {
    slug: "nutrition-tracker", name: "Nutrition Tracker", label: "Make meal logging more practical", pillar: "Health", status: "Expected in 2027", ai: "AI feature planned",
    description: "A planned tool for keeping a record of meals, with optional photo-based estimates that you can review and adjust.",
    highlights: ["Record meals in a convenient workflow.", "Planned AI-assisted food photo estimates with user review.", "Keep the focus on useful meal information rather than perfection."],
    connects: ["meal-planner", "cookbook"],
  },
  {
    slug: "workout-generator", name: "Workout Generator", label: "Plan movement that fits", pillar: "Health", status: "Expected in 2027", ai: "AI feature planned",
    description: "A planned tool to assemble workouts around your available equipment, preferences and movement goals.",
    highlights: ["Explore workouts suited to available equipment.", "Use Exercise DB as a movement reference.", "Review any suggested workout and adapt it to your own ability."],
    connects: ["exercise-db", "battle-board"],
  },
  {
    slug: "meal-planner", name: "Meal Planner", label: "Decide what to cook ahead of time", pillar: "Health", status: "Expected in 2027", ai: "AI feature planned",
    description: "A planned meal-planning space for organizing the meals that work for your household and schedule.",
    highlights: ["Plan meals for the upcoming week.", "Keep meal decisions in one place.", "Pair meal planning with your own recipes."],
    connects: ["cookbook", "nutrition-tracker"],
  },
  {
    slug: "cookbook", name: "Cookbook", label: "Keep the recipes you love", pillar: "Health", status: "Expected in 2027", ai: "AI optional",
    description: "A planned personal recipe library to organize favourite meals and revisit dishes worth making again.",
    highlights: ["Organize your own favourite recipes.", "Find dishes when you need a quick meal idea.", "Connect your recipe library with future meal-planning tools."],
    connects: ["meal-planner", "nutrition-tracker"],
  },
  {
    slug: "goal-architecture", name: "Goal Architecture", label: "Give the bigger picture a shape", pillar: "Grow", status: "Expected in 2027", ai: "AI optional",
    description: "A planned workspace for clarifying bigger goals and breaking them into the smaller steps you can act on today.",
    highlights: ["Define the larger goal and why it matters.", "Break it into milestones and actionable steps.", "Link your longer-term plans to future execution tools."],
    connects: ["the-campaign", "daily-ops", "dashboard"],
  },
  {
    slug: "journal", name: "Journal", label: "Give your thoughts a place", pillar: "Focus", status: "Expected in 2027", ai: "AI optional",
    description: "A planned space for keeping personal reflections and notes, separate from the tasks and projects you work through each day.",
    highlights: ["Write and revisit personal reflections.", "Capture ideas or notes without turning everything into a task.", "Build a small, repeatable reflection habit."],
    connects: ["brain-dump", "goal-architecture"],
  },
  {
    slug: "sermon-library", name: "Sermon Library", label: "Remember what you heard on Sunday", pillar: "Faith", status: "Expected in 2027", ai: "AI optional",
    description: "A planned home for the sermons you hear: the main points, the Bible passages, and what you want to do about them this week.",
    highlights: ["Write your own notes, or paste them in.", "Planned AI-assisted notes from a public YouTube link, with your own Gemini key.", "Turn a message into one or two things to do this week."],
    connects: ["word-and-spirit", "daily-brief", "dashboard"],
  },
  {
    slug: "the-campaign", name: "The Campaign", label: "A 12-week goal planner", pillar: "Grow", status: "Expected in 2027", ai: "AI optional",
    description: "A planned 12-week execution tool: break a large goal into manageable weeks, track progress and adjust your priorities as you learn.",
    highlights: ["Set one clear outcome for a 12-week period.", "Record weekly actions and checkpoints.", "Review what worked and what needs to change before the next sprint."],
    connects: ["goal-architecture", "daily-ops", "field-base"],
  },
  {
    slug: "money-tracker", name: "Money Tracker", label: "Make money decisions visible", pillar: "Grow", status: "Expected in 2027", ai: "AI optional",
    description: "A planned personal finance workspace to visualize spending and savings goals alongside the rest of your life.",
    highlights: ["Organize personal financial information.", "Keep track of savings goals.", "Use information to plan ahead, without requiring financial advice from an AI."],
    connects: ["goal-architecture", "dashboard"],
  },
  {
    slug: "idea-generator", name: "Idea Generator", label: "Six ideas at a time", pillar: "Grow", status: "Expected in 2027", ai: "AI optional",
    description: "A planned place to go when you need ideas: a small business, a video, a gift or a free weekend. Say what it is for, and get six, each with a small first step.",
    highlights: ["Get six ideas at a time, with the effort and the cost to start.", "Save the good ones and write down your own.", "Works from a built-in list; add your own AI key for ideas made around you."],
    connects: ["brainstorm", "goal-architecture", "pomodoro-timer"],
  },
  {
    slug: "brainstorm", name: "Brainstorm", label: "From rough idea to first steps", pillar: "Focus", status: "Expected in 2027", ai: "AI optional",
    description: "A planned thinking space where Gideon helps you talk a rough idea or a problem through, then puts it together as a short plan.",
    highlights: ["Think out loud, by typing or with the talk button.", "Finish with a short plan you can edit, copy or download.", "Send the first steps to Daily Ops, or make the plan a goal."],
    connects: ["idea-generator", "daily-ops", "goal-architecture"],
  },
  {
    slug: "pomodoro-timer", name: "Pomodoro Timer", label: "One thing at a time", pillar: "Focus", status: "Expected in 2027", ai: "No AI required",
    description: "A planned focus timer: pick one thing, work on it for 25 minutes, then take a break. It keeps counting when you close the page.",
    highlights: ["Choose your own focus and break lengths.", "Pick a task from your lists and tick it off when the time is up.", "See your focus minutes for the week and earn XP for full rounds."],
    connects: ["daily-ops", "field-base", "goal-architecture"],
  },
  {
    slug: "therapy-vault", name: "Therapy Vault", label: "Your notes, ready for your therapist", pillar: "Focus", status: "Expected in 2027", ai: "AI optional",
    description: "A planned private notebook for the work you do in therapy. Before a session, tick the notes you want to share, and your own AI key turns them into one page for your therapist. It opens with your password and locks again by itself. It is a place for your notes, not a replacement for a therapist.",
    highlights: ["Turn the notes you choose into a one-page summary to print or share. Nothing else in it goes to an AI.", "Keep a list of what to bring up next time, and write about your sessions.", "Gather what helps you, and who to call, for a hard day."],
    connects: ["journal"],
  },
  {
    slug: "habit-forge", name: "Habit Forge", label: "Small habits that get stronger", pillar: "Focus", status: "Expected in 2027", ai: "No AI required",
    description: "A planned habit tracker that doesn't punish a missed day. Tick off a small habit and watch it grow from Spark to Forged. When life gets in the way, do the small version and it still counts.",
    highlights: ["Choose every day, certain days or a few times a week.", "Set a small version of each habit for hard days.", "Count the days since you quit something, kept on its own private page."],
    connects: ["daily-brief", "goal-architecture"],
  },
  {
    slug: "second-brain", name: "Second Brain", label: "Write it down once, find it again", pillar: "Focus", status: "Expected in 2027", ai: "AI optional",
    description: "A planned home for everything you want to remember. Write a note, find it later with one word, and link notes that belong together.",
    highlights: ["Search every note, and sort them into notebooks if you like.", "Have a note come back on a day you choose.", "Add your own AI key to ask your notes a question. Notes you mark private are never sent."],
    connects: ["brain-dump", "journal", "brainstorm"],
  },
];

/** Apps come out in stages, never all at once: the first release, then the Full tier's apps, then the rest. */
const LATER_STAGE: readonly string[] = ["the-campaign", "money-tracker", "idea-generator", "brainstorm", "pomodoro-timer", "therapy-vault", "habit-forge", "second-brain"];
export const ROADMAP_STAGES = [
  { title: "Next, after the first release", note: "Planned for the Full, Complete and Premium rewards throughout 2027, released as testing passes.", features: PRODUCT_FEATURES.filter((f) => f.status === "Expected in 2027" && !LATER_STAGE.includes(f.slug)) },
  { title: "Later on", note: "Planned for the Complete and Premium rewards after earlier releases, only as each app passes testing.", features: PRODUCT_FEATURES.filter((f) => f.status === "Expected in 2027" && LATER_STAGE.includes(f.slug)) },
] as const;

export function getProductFeature(slug: string) {
  return PRODUCT_FEATURES.find((feature) => feature.slug === slug);
}
export const PRODUCT_STATUS_ORDER: readonly ProductStatus[] = ["Core feature", "First release planned", "Expected in 2027"];

