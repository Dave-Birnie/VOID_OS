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
  ai: "No AI required" | "AI optional";
  highlights: readonly string[];
  connects: readonly string[];
  /** What it looks like on a computer. The recordings show it on a phone. */
  image?: { dark: string; light: string; alt: string; width: number; height: number };
}

export const PILLARS = [
  { name: "Execute", subtitle: "Turn intentions into actions", description: "A personal task list and a work board, connected without being mixed together.", apps: ["daily-ops", "field-base"] },
  { name: "Grow", subtitle: "Make goals measurable", description: "See XP and progress today; connect longer-term goals as the roadmap grows.", apps: ["dashboard", "the-campaign"] },
  { name: "Faith", subtitle: "Make space for what matters", description: "Scripture memory, prayer and reflection, with tools you choose to use.", apps: ["word-and-spirit", "daily-brief", "sermon-library"] },
  { name: "Focus", subtitle: "Clear your mental clutter", description: "Capture the thoughts competing for attention and choose what to act on next.", apps: ["brain-dump", "gideon", "pomodoro-timer"] },
  { name: "Health", subtitle: "Build sustainable habits", description: "Small wins, practical movement and a weekly board designed around consistency.", apps: ["battle-board", "exercise-db"] },
] as const;

const dashboardImage = {
  dark: "/screens/looks/dashboard-dark.webp", light: "/screens/looks/dashboard-light.webp", width: 1600, height: 1075,
  alt: "The ready-made Command center on the VOID OS dashboard, with demo data: total XP in the XP Reactor, XP over the last 30 days, today's XP in each life area, the next level, open to-dos and the weather.",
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
    description: "Write down everything on your mind in one place, home and work mixed together. VOID OS sorts it into the right lists, and saves nothing until you say yes.",
    highlights: ["Type a list of thoughts or use the built-in talk button.", "Without an AI key, say where each line goes, such as “to Field Base by Friday”.", "With your own AI key, write the way you talk. You still review everything before it's saved."],
    connects: ["daily-ops", "field-base", "gideon"],
  },
  {
    slug: "gideon", name: "Gideon", label: "Help across your Life OS", pillar: "Focus", status: "Core feature", ai: "AI optional",
    description: "Ask in your own words, and Gideon opens the right app, finds what you need or adds it for you. He shows you first, and changes nothing until you say yes.",
    highlights: ["Set commands and in-app help work without an AI key.", "Ask for a short tour of the app you have open.", "Add your own AI key to talk more freely; any AI-provider charges are separate."],
    connects: ["brain-dump", "dashboard", "daily-ops"],
  },
  {
    slug: "daily-ops", name: "Daily Ops", label: "Your daily command center", pillar: "Execute", status: "First release planned", ai: "No AI required",
    description: "Stay on top of personal tasks with clear categories, due dates, priorities and a daily completion goal. Every finished action is a small win.",
    highlights: ["Add and organize tasks by category and due date.", "Switch between list, board, done and stats views.", "See daily progress and earn XP as you complete tasks."],
    connects: ["field-base", "daily-brief", "brain-dump"],
  },
  {
    slug: "field-base", name: "Field Base", label: "Your work, in motion", pillar: "Execute", status: "First release planned", ai: "AI optional",
    description: "Keep work tasks on a board of their own, so they don't spill over into your personal to-do list. A living tree grows as you finish work, and its leaves show how stretched you are.",
    highlights: ["Move jobs through stages, from not started to completed.", "Write down how a job went, and look it up later in the archive.", "Bring starred work into your Daily focus widget; with your own AI key, break a job into steps."],
    connects: ["daily-ops", "brain-dump", "daily-brief"],
  },
  {
    slug: "battle-board", name: "Battle Board", label: "Small wins. Big momentum.", pillar: "Health", status: "First release planned", ai: "No AI required",
    description: "Build consistency with a personalized 25-square weekly activity board. Start with approachable habits, movement and recovery, then celebrate the actions you complete.",
    highlights: ["Build a weekly board with activities based on your goals and equipment.", "Learn how a movement is done from the exercise library.", "Earn XP and badges for completed actions, not for weight or calorie targets."],
    connects: ["exercise-db", "dashboard", "daily-brief"],
  },
  {
    slug: "exercise-db", name: "Exercise DB", label: "Discover movements that fit", pillar: "Health", status: "First release planned", ai: "No AI required",
    description: "Browse a practical exercise library alongside Battle Board. Pick a muscle group, filter by the equipment you have and explore a movement before trying it.",
    highlights: ["Find exercises by muscle group, equipment and level.", "Use how-to videos where available.", "Add your own exercises to the library."],
    connects: ["battle-board", "workout-generator"],
  },
  {
    slug: "word-and-spirit", name: "Word & Spirit", label: "Scripture, one verse at a time", pillar: "Faith", status: "First release planned", ai: "No AI required",
    description: "Paste in any passage, from the Bible version you like, and learn it by heart with short games.",
    highlights: ["Practise with flashcards, a word bank, word order and fill in the blanks.", "See how well you know each verse. Five stars means you know it by heart.", "Keep a memory verse on the customizable dashboard."],
    connects: ["daily-brief", "dashboard"],
  },
  {
    slug: "daily-brief", name: "Daily Brief", label: "A calmer start to your day", pillar: "Focus", status: "First release planned", ai: "AI optional",
    description: "See today's tasks, work priorities, weather, prayers and progress in a single morning overview, rather than jumping between tools.",
    highlights: ["Review your day and an actionable starting point.", "See progress from Daily Ops and Battle Board together.", "Make time for prayer and reflection using the dedicated views."],
    connects: ["daily-ops", "field-base", "word-and-spirit"],
  },
  {
    slug: "nutrition-tracker", name: "Nutrition Tracker", label: "Make meal logging more practical", pillar: "Health", status: "Expected in 2027", ai: "AI optional",
    description: "Log what you eat by searching thousands of foods, scanning a barcode or building your own meals. With your own AI key, take a photo of your plate and check the estimate before it's saved.",
    highlights: ["Put your shake or breakfast together once, and log it again with one tap.", "See calories, protein, carbs, fat and fibre add up through the day.", "Look back at any day on the calendar."],
    connects: ["meal-planner", "cookbook"],
  },
  {
    slug: "workout-generator", name: "Workout Generator", label: "Plan movement that fits", pillar: "Health", status: "Expected in 2027", ai: "AI optional",
    description: "Say how long you have and what to work on, and get a workout for the equipment you own, with the weight to use for each exercise.",
    highlights: ["Every exercise comes from Exercise DB, with how to do it.", "Tell it one lift you know, and it works out your weights.", "Swap what you don't like, or follow a plan that runs for a few weeks."],
    connects: ["exercise-db", "battle-board"],
  },
  {
    slug: "meal-planner", name: "Meal Planner", label: "Decide what to cook ahead of time", pillar: "Health", status: "Expected in 2027", ai: "AI optional",
    description: "Fill your week with meals in one press, swap what you don't like, and get a grocery list sorted by aisle.",
    highlights: ["Say how many you cook for and which foods to leave out.", "Tick things off in the store, and add anything else you need.", "Put your own recipes from Cookbook on the plan too."],
    connects: ["cookbook", "nutrition-tracker"],
  },
  {
    slug: "cookbook", name: "Cookbook", label: "Keep the recipes you love", pillar: "Health", status: "Expected in 2027", ai: "AI optional",
    description: "Keep your recipes in one place, find what you can cook with the food you have, and follow a recipe one step at a time.",
    highlights: ["Paste a recipe, give a link or write your own, and check it before it's saved.", "Type what's in the fridge to see the recipes that need the least shopping.", "Cook with big letters, timers and steps that can be read out loud."],
    connects: ["meal-planner", "nutrition-tracker"],
  },
  {
    slug: "goal-architecture", name: "Goal Architecture", label: "Give the bigger picture a shape", pillar: "Grow", status: "Expected in 2027", ai: "AI optional",
    description: "Break a big goal into small steps, and see only the next one. Tick it, and the next step appears.",
    highlights: ["Start from a ready-made goal or write your own.", "Work on up to five goals at once. The rest wait under Later.", "With your own AI key, it can look up costs, places and dates for a goal."],
    connects: ["the-campaign", "daily-ops", "dashboard"],
  },
  {
    slug: "journal", name: "Journal", label: "Give your thoughts a place", pillar: "Focus", status: "Expected in 2027", ai: "No AI required",
    description: "One private page a day, with your mood and a sentence or two. It saves while you write, and a year from now it shows you today again.",
    highlights: ["Ask for a question when you don't know what to write.", "Search your past days, or jump to any date.", "Nothing you write in it goes to an AI."],
    connects: ["brain-dump", "goal-architecture"],
  },
  {
    slug: "sermon-library", name: "Sermon Library", label: "Remember what you heard on Sunday", pillar: "Faith", status: "Expected in 2027", ai: "AI optional",
    description: "Keep the sermons you hear: the main points, the Bible passages, and what you want to do about them this week.",
    highlights: ["Write your own notes, or paste them in.", "Get notes from a public YouTube link, with your own Gemini key.", "Turn a message into one or two things to do this week."],
    connects: ["word-and-spirit", "daily-brief", "dashboard"],
  },
  {
    slug: "the-campaign", name: "The Campaign", label: "A 12-week goal planner", pillar: "Grow", status: "Expected in 2027", ai: "AI optional",
    description: "Plan twelve weeks instead of a year. Choose up to three goals and what you'll do for them every week, and see a score for each week.",
    highlights: ["Do 80% of a week's plan, and the week is won.", "See all twelve weeks at a glance, and look back at any of them.", "Change the plan when it's too much. Weeks that are over keep their score."],
    connects: ["goal-architecture", "daily-ops", "field-base"],
  },
  {
    slug: "money-tracker", name: "Money Tracker", label: "Make money decisions visible", pillar: "Grow", status: "Expected in 2027", ai: "No AI required",
    description: "See what came in, what went out and what is left this month, with your bills and savings goals on the same page.",
    highlights: ["Type an amount and a word, and it sorts itself.", "Bring in a CSV file from your bank, and check the list before it's saved.", "It never connects to your bank, and nothing in it goes to an AI."],
    connects: ["goal-architecture", "dashboard"],
  },
  {
    slug: "idea-generator", name: "Idea Generator", label: "Six ideas at a time", pillar: "Grow", status: "Expected in 2027", ai: "AI optional",
    description: "A place to go when you need ideas: a small business, a video, a gift or a free weekend. Say what it is for, and get six, each with a small first step.",
    highlights: ["Get six ideas at a time, with the effort and the cost to start.", "Save the good ones and write down your own.", "Works from a built-in list; add your own AI key for ideas made around you."],
    connects: ["brainstorm", "goal-architecture", "pomodoro-timer"],
  },
  {
    slug: "brainstorm", name: "Brainstorm", label: "From rough idea to first steps", pillar: "Focus", status: "Expected in 2027", ai: "AI optional",
    description: "Talk a rough idea or a problem through with Gideon, who asks questions and pushes back a little. At the end, your answers become a short plan.",
    highlights: ["Think out loud, by typing or with the talk button.", "Finish with a short plan you can edit, copy or download.", "Send the first steps to Daily Ops, or make the plan a goal."],
    connects: ["idea-generator", "daily-ops", "goal-architecture"],
  },
  {
    slug: "pomodoro-timer", name: "Pomodoro Timer", label: "One thing at a time", pillar: "Focus", status: "Expected in 2027", ai: "No AI required",
    description: "Pick one thing, work on it for 25 minutes, then take a break. It keeps counting when you close the page.",
    highlights: ["Choose your own focus and break lengths.", "Pick a task from your lists and tick it off when the time is up.", "See your focus minutes for the week and earn XP for full rounds."],
    connects: ["daily-ops", "field-base", "goal-architecture"],
  },
  {
    slug: "therapy-vault", name: "Therapy Vault", label: "Your notes, ready for your therapist", pillar: "Focus", status: "Expected in 2027", ai: "AI optional",
    description: "A private notebook for the work you do in therapy. Before a session, tick the notes you want to share, and your own AI key turns them into one page for your therapist. It opens with your password and locks again by itself. It is a place for your notes, not a replacement for a therapist.",
    highlights: ["Turn the notes you choose into a one-page summary to print or share. Nothing else in it goes to an AI.", "Keep a list of what to bring up next time, and write about your sessions.", "Gather what helps you, and who to call, for a hard day."],
    connects: ["journal"],
  },
  {
    slug: "habit-forge", name: "Habit Forge", label: "Small habits that get stronger", pillar: "Focus", status: "Expected in 2027", ai: "AI optional",
    description: "A habit tracker that doesn't punish a missed day. Tick off a small habit and watch it grow from Spark to Forged. When life gets in the way, do the small version and it still counts.",
    highlights: ["Choose every day, certain days or a few times a week.", "Set a small version of each habit for hard days.", "Count the days since you quit something, kept on its own private page."],
    connects: ["daily-brief", "goal-architecture"],
  },
  {
    slug: "second-brain", name: "Second Brain", label: "Write it down once, find it again", pillar: "Focus", status: "Expected in 2027", ai: "AI optional",
    description: "One home for everything you want to remember. Write a note, find it later with one word, and link notes that belong together.",
    highlights: ["Search every note, and sort them into notebooks if you like.", "Have a note come back on a day you choose.", "Add your own AI key to ask your notes a question. Notes you mark private are never sent."],
    connects: ["brain-dump", "journal", "brainstorm"],
  },
];

/** Apps come out in stages, never all at once: the first release, then the Full tier's apps, then the rest. */
const LATER_STAGE: readonly string[] = ["the-campaign", "money-tracker", "idea-generator", "brainstorm", "pomodoro-timer", "therapy-vault", "habit-forge", "second-brain"];
export const ROADMAP_STAGES = [
  { title: "Goal: March to May 2027", note: "Planned for the Full, Complete and Premium rewards, a few at a time.", features: PRODUCT_FEATURES.filter((f) => f.status === "Expected in 2027" && !LATER_STAGE.includes(f.slug)) },
  { title: "Goal: June and July 2027", note: "Planned for the Complete and Premium rewards, a few at a time once the apps above are out.", features: PRODUCT_FEATURES.filter((f) => f.status === "Expected in 2027" && LATER_STAGE.includes(f.slug)) },
] as const;

/** The apps by Kickstarter package. Each package also has everything in the ones before it. */
export const PACKAGES = [
  { id: "builder", name: "Builder", first: true, features: PRODUCT_FEATURES.filter((f) => f.status !== "Expected in 2027") },
  { id: "full", name: "Full", first: false, features: ROADMAP_STAGES[0].features },
  { id: "complete", name: "Complete", first: false, features: ROADMAP_STAGES[1].features },
] as const;

export function getProductFeature(slug: string) {
  return PRODUCT_FEATURES.find((feature) => feature.slug === slug);
}
export const PRODUCT_STATUS_ORDER: readonly ProductStatus[] = ["Core feature", "First release planned", "Expected in 2027"];

