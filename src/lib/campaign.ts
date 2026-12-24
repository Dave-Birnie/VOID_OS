// Current planning figures from the pre-existing marketing page. No checkout
// or guaranteed reward availability until the official campaign is launched.
/** When the first tier is planned to launch, and how the rest follows. Used wherever the site gives a date. */
export const FIRST_LAUNCH = "end of February 2027";
export const NEXT_APPS = "If Kickstarter is successfully funded, our first-version target for Early Bird and Builder is the end of February 2027, subject to testing. For later apps throughout 2027, we aim for one or two apps per month, released only as they pass testing. Dates and cadence are goals, not guarantees.";

export const CAMPAIGN_TIERS = [
  { name: "Fan", when: "", price: 25, tag: "Supporter", features: ["Unlisted build videos", "Watch-the-Dev Portal"], note: "Follow the build; no software included." },
  { name: "Early Bird", when: "Target if funded and tested: end of February 2027", price: 149, tag: "Only 10 spots", features: ["VOID OS Core: dashboard, Brain Dump, Gideon, life areas and XP", "Daily Ops, Field Base, Battle Board, Word & Spirit and Daily Brief", "Bonus exercise library and Fan access"], note: "The same software as Builder for $50 less. Limited to 10 backers, then Builder is the way in." },
  { name: "Builder", when: "Target if funded and tested: end of February 2027", price: 199, tag: "First version", features: ["Same software bundle as Early Bird", "Bonus exercise library", "Fan access"], note: "The proposed standard software tier." },
  { name: "Full", when: "Planned throughout 2027 as testing passes", price: 299, tag: "Expanded roadmap", features: ["Everything in Builder", "Nutrition Tracker and Workout Generator as finished", "Meal Planner, Cookbook, Goal Architecture, Journal and Sermon Library as finished"], note: "Everything in Builder, plus seven more planned apps." },
  { name: "Complete", when: "Planned throughout 2027 as testing passes", price: 499, tag: "Recommended", features: ["Everything in Full", "The Campaign (12-week planner), Money Tracker, Idea Generator, Brainstorm, Pomodoro Timer, Therapy Vault, Habit Forge and Second Brain as finished", "20 apps in all, plus the bonus exercise library"], note: "Every planned app, as it comes out." },
  { name: "Premium", when: "Planned early access as each app passes testing", price: 799, tag: "Only 10 spots", features: ["Everything in Complete", "Early access to all apps", "A one-on-one setup call, with setup done for you", "Priority support", "New app releases for two years"], note: "The highest proposed tier, limited to 10 backers. Scope and delivery to be confirmed." },
] as const;

export const CAMPAIGN_FAQ = [
  { question: "How do I get VOID OS?", answer: "The first Kickstarter offering is planned as a ZIP of self-hostable software. You upload it to compatible PHP hosting, connect a MySQL or MariaDB database and follow the setup wizard. Join the waitlist for the release and campaign announcements." },
  { question: "Do all the apps come out at once?", answer: "No. The Early Bird and Builder tiers are planned to come first, targeting the end of February 2027 if Kickstarter is successfully funded and testing passes. They have five apps plus the bonus exercise library. Later apps are planned throughout 2027: Full apps first, then the rest. We aim for one or two apps per month, released only as they pass testing. The cadence is not guaranteed. Premium backers are planned to get each app early when ready. These are targets, not guaranteed dates; the official campaign will confirm terms." },
  { question: "Do I have to pay monthly for the self-hosted version?", answer: "No recurring VOID OS software subscription is planned for the Kickstarter software rewards. The proposed terms are a one-time purchase, ongoing use of the delivered version and two years of updates, with optional paid upgrades after that. Your own hosting and optional AI provider may charge separately." },
  { question: "Do I need an AI key?", answer: "No AI key is required for ordinary non-AI workflows. Gideon's richer language features use your own supported provider key if you choose to enable them. Provider charges and data-handling terms apply." },
  { question: "What is a founding-member signup?", answer: "The waitlist is a free way to receive launch news, not a pledge or a guaranteed discount. Existing free community accounts have a referral ladder; five successful signups you refer earn Founding Backer status, and other milestones unlock community perks." },
  { question: "Are prices or launch dates final?", answer: "No. The listed reward figures and scope are current proposals, subject to the official campaign's final terms. No purchase takes place on voidos.io; the official Kickstarter page will be the place to confirm pledges." },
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

