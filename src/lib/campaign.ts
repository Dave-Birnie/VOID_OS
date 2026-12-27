// The proposed Kickstarter figures. No checkout or guaranteed reward availability
// until the official campaign is launched. Every price and date on the site comes from here.

/** The campaign is in Canadian dollars. */
export const money = (amount: number) => "CA$" + amount.toLocaleString("en-CA");
export const CAMPAIGN_GOAL = 1500;
/** When version one is planned if the campaign is funded, and how the rest follows. */
export const FIRST_LAUNCH = "end of February 2027";
/** When all 20 apps are planned to be out. */
export const ALL_APPS = "end of July 2027";
export const NEXT_APPS = "The apps come out in stages, not all at once. If the campaign is funded, version one is planned for the end of February 2027. Newly tested apps follow every few weeks, and the goal is to have all 20 out by the end of July 2027.";

/** How people can install it. Every page takes the words from here, so "once it's tested" goes everywhere at once when Docker is ready. */
export const INSTALL_WAYS = "shared PHP hosting, or Docker once it's tested";
/** The same for every tier with software in it. */
export const EVERY_SOFTWARE_TIER = [`Two ways to install: ${INSTALL_WAYS}`, "The same license", "The same two years of updates", "No monthly VOID OS subscription"];

/** What every tier gets, and all that the Fan tier gets. */
const FAN = "backer-only Kickstarter updates, exclusive private app walkthrough videos and feature previews";
const EARLY_BIRD_PRICE = 29, BUILDER_PRICE = 99;
const VERSION_ONE = `Goal: ${FIRST_LAUNCH}, if funded`;

export const CAMPAIGN_TIERS = [
  { name: "Fan", gets: "Private videos and updates", when: "", price: 5, tag: "Supporter", features: ["Backer-only Kickstarter updates", "Exclusive private app walkthrough videos", "Feature previews"], note: "Support the project. This tier has no software license, no hosted access and no Watch-the-Dev Portal." },
  { name: "Early Bird", gets: "The Builder package", when: VERSION_ONE, price: EARLY_BIRD_PRICE, tag: "Only 10 spots", features: ["VOID OS Core: dashboard, Brain Dump, Gideon, life areas and XP", "Daily Ops, Field Base, Battle Board, Word & Spirit and Daily Brief", "Bonus exercise library", `The Fan benefits: ${FAN}`], note: `The same first-release software as the ${money(BUILDER_PRICE)} Builder tier. You save ${money(BUILDER_PRICE - EARLY_BIRD_PRICE)}. Limited to 10 backers, then Builder is the way in.` },
  { name: "Builder", gets: "The first 5 apps", when: VERSION_ONE, price: BUILDER_PRICE, tag: "First version", features: ["Same software bundle as Early Bird", "Bonus exercise library", `The Fan benefits: ${FAN}`], note: "The proposed standard software tier." },
  { name: "Full", gets: "12 apps", when: "Goal: 7 more apps, March to May 2027", price: 199, tag: "Expanded roadmap", features: ["Everything in Builder", "Nutrition Tracker and Workout Generator, once they're tested", "Meal Planner, Cookbook, Goal Architecture, Journal and Sermon Library, once they're tested"], note: "Everything in Builder, plus seven more planned apps." },
  { name: "Complete", gets: "All 20 apps", when: `Goal: all 20 apps by the ${ALL_APPS}`, price: 399, tag: "Recommended", features: ["Everything in Full", "The Campaign (12-week planner), Money Tracker, Idea Generator, Brainstorm, Pomodoro Timer, Therapy Vault, Habit Forge and Second Brain, once they're tested", "20 apps in all, plus the bonus exercise library"], note: "Every planned app, as it comes out." },
  { name: "Premium", gets: "All apps, personal setup, priority support and early access", when: "Each new app before the other tiers", price: 599, tag: "Only 10 spots", features: ["Everything in Complete", "Early access to all apps", "A one-on-one setup call, with setup done for you", "Priority support", "New app releases for two years"], note: "The highest proposed tier, limited to 10 backers. Scope and delivery to be confirmed." },
] as const;

const priceOf = (name: (typeof CAMPAIGN_TIERS)[number]["name"]) => money(CAMPAIGN_TIERS.find((t) => t.name === name)!.price);
/** "Builder CA$199", for lists of tiers. */
export const tierPrice = (name: (typeof CAMPAIGN_TIERS)[number]["name"]) => `${name} ${priceOf(name)}`;
export const FAN_ANSWER = `For ${priceOf("Fan")} you support the project and get ${FAN}. It doesn't include a software license, hosted access or the Watch-the-Dev Portal.`;

export const CAMPAIGN_FAQ = [
  { question: "How do I get VOID OS?", answer: `The first Kickstarter offering is planned as a ZIP of software you install yourself. Every software tier has two ways to do that: ${INSTALL_WAYS}. On hosting, you upload the files, connect a MySQL or MariaDB database and follow the setup wizard. Join the waitlist for the release and campaign announcements.` },
  { question: "Can I run it with Docker?", answer: "That's the plan, for every software tier, with the same license and at no extra cost. We're still testing it, so shared PHP hosting comes first. If you run it at home, the microphone and the live barcode scanner on your phone also need a secure address (https)." },
  { question: "Are all the apps finished?", answer: "No. The apps run in test builds, and they're still being tested and fixed. The screens on this site come from those builds, with made-up data. Each app is released once it has been tested." },
  { question: "Do all the apps come out at once?", answer: "No. If the campaign is funded, version one has a goal of the end of February 2027. It has the dashboard, five apps and the bonus exercise library, for Early Bird and Builder. Newly tested apps then follow every few weeks: the seven Full apps from March to May, then the last eight in June and July. The goal is to have all 20 out by the end of July 2027. Premium backers are planned to get each app early. These dates are estimates, and the official campaign will have the final timing." },
  { question: "What does the Fan tier include?", answer: FAN_ANSWER + " Every higher tier gets these benefits too." },
  { question: "Is there a monthly fee or a hosted plan?", answer: "No. VOID OS is self-hosted: you install it on your own hosting, and there is no monthly VOID OS plan. The proposed terms are a one-time purchase, ongoing use of the delivered version and two years of updates, with optional paid upgrades after that. Your own hosting and optional AI provider may charge separately." },
  { question: "Do I need an AI key?", answer: "No. AI is optional, and ordinary non-AI workflows need no key. Gideon's richer language features use your own supported provider key if you choose to enable them. Provider charges and data-handling terms apply." },
  { question: "What does joining the waitlist do?", answer: "You get an email when the Kickstarter opens, and you help us show that people want this. It's free. It isn't a pledge, and it doesn't hold a spot, a reward or a discount for you." },
  { question: "Is the waitlist the same as an account?", answer: "No. An account is free too, and it's for this website: Dev Journey, badges and your own invite link. When five people create an account with your link, you earn Founding Backer status, and other milestones unlock community perks. If you want an email when the Kickstarter opens, join the waitlist as well." },
  { question: "Are prices or launch dates final?", answer: "No. The listed reward figures are in Canadian dollars. They and the scope are current proposals, subject to the official campaign's final terms. No purchase takes place on voidos.io; the official Kickstarter page will be the place to confirm pledges." },
] as const;

export function kickstarterUrl(): string | null {
  const value = process.env.NEXT_PUBLIC_KICKSTARTER_URL;
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && (url.hostname === "kickstarter.com" || url.hostname === "www.kickstarter.com") ? url.href : null;
  } catch {
    return null;
  }
}
