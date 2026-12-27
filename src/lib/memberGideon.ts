import { ALL_APPS, FIRST_LAUNCH, INSTALL_WAYS } from "@/lib/campaign";
import { DEV_PASS_AT } from "@/lib/referralTiers";
import { siteConfig } from "@/lib/site";

// Gideon on the member pages. The answers are written in advance and nothing is sent anywhere. The Gideon that can
// use an AI is the one in the VOID OS people install.
export interface Answer { text: string; href?: string; go?: string }

const PASS = `A Dev Pass opens every dev log and the chat with Dave. You get one when ${DEV_PASS_AT} friends join with your link.`;
// The first one that fits is the answer, so the narrow ones come first.
export const ANSWERS: readonly (readonly [RegExp, Answer])[] = [
  [/\b(a\.?i\.?|chatgpt|claude|gemini|gpt|openai)\b|api key/, { text: "My answers here are written in advance, and what you type stays in your browser. In VOID OS itself I can use an AI, with a key of your own. It works without one too." }],
  [/delete|privacy|my data|personal (data|details|information)/, { text: "The privacy page says what this website keeps about you, and how to have it deleted.", href: "/privacy", go: "Open the privacy page" }],
  [/pass ?word/, { text: "You can choose a new password at any time. We send a link to your email address, and it works once.", href: "/password", go: "Choose a new password" }],
  [/dev pass|\bpass\b|backstage|unlock|locked/, { text: PASS, href: "/dashboard#unlock-path", go: "See how far I am" }],
  [/e-?mail address|my e-?mail/, { text: `Your email address can't be changed on this page yet. Write to ${siteConfig.privacyEmail} and we'll help.` }],
  [/wait ?list|(kickstarter|campaign).*\b(open|start|launch|live|begin)|\b(open|start|launch|live|begin).*(kickstarter|campaign)/, { text: "The Kickstarter isn't open yet, and there's no date for it yet. Its waitlist is separate from your account: join it, and we'll email you when it opens.", href: "/kickstarter#waitlist", go: "Join the waitlist" }],
  [/invit|\brefer|friend|recruit|ladder|my link|\bshare/, { text: `Your invite link is on Home. Send it to a friend: when they create an account, you both get a badge. 3, 5 and ${DEV_PASS_AT} friends bring more.`, href: "/dashboard#unlock-path", go: "Go to my link" }],
  [/install|download|docker|(open|use|start) (an|the|my) app|\brun\b|hosting|where.*apps?\b/, { text: `The apps don't run on this website. VOID OS is software you install yourself, and the first version isn't out yet. Every software tier has two ways to install it: ${INSTALL_WAYS}. You can watch every app work in our test build.`, href: "/apps", go: "Watch the apps" }],
  [/\bwhen\b|release|launch|\bready\b|roadmap|come out|coming/, { text: `If the Kickstarter is funded, the goal for version one is the ${FIRST_LAUNCH}. More apps follow every few weeks, and the goal is to have all 20 out by the ${ALL_APPS}.`, href: "/dashboard/store", go: "See the apps by stage" }],
  [/price|\bcosts?\b|\btiers?\b|package|kickstarter|pledge|\bback(er|ing)?s?\b|\bbuy|\bpay/, { text: "The Kickstarter page shows every package, what is in it and the planned price.", href: "/kickstarter", go: "See the packages" }],
  [/\brank|leaderboard|first place|top \d/, { text: "The leaderboard shows who brought in the most friends and who has the most badges. You need a @handle to be on it, and in Settings you can take yourself off.", href: "/leaderboard", go: "Open the leaderboard" }],
  [/badge|achievement|\bearn/, { text: "There are 10 badges. Home shows the ones you have, and what to do for the others.", href: "/dashboard#badges", go: "See my badges" }],
  [/journey|dev ?log|video|watch/, { text: `Dev Journey has Dave's videos and notes about building VOID OS. Some are open to every member. The others open with a Dev Pass, for ${DEV_PASS_AT} friends who joined.`, href: "/dev-journey", go: "Open Dev Journey" }],
  [/\bchat\b|dave|message|contact|support|question for/, { text: "The chat is a private line to Dave: only the two of you can read it. It opens with a Dev Pass.", href: "/community-chat", go: "Open the chat" }],
  [/theme|dark|light|colou?r|font|text size|bigger|smaller|appearance/, { text: "In Settings you choose dark, light or void, and small, medium or large text. It changes right away.", href: "/dashboard/settings", go: "Open Settings" }],
  [/verse|quote|scripture|bible|encourag/, { text: "The verse and the quote at the top of Home change every day. In Settings you can switch off either one.", href: "/dashboard/settings#home", go: "Open Settings" }],
  [/handle|profile|picture|photo|avatar|\bbio\b|username|my name|nickname/, { text: "Your name, picture, @handle and bio are in Settings. With a @handle you also get a public page and a place on the leaderboard.", href: "/dashboard/settings#profile", go: "Change my profile" }],
  [/layout|widget|\bmove|rearrange|reorder|\bhide|\bedit\b|\bbox/, { text: "Press “Edit layout” at the top of Home. The arrows move a box and the eye hides it. Press “Done” when you like it.", href: "/dashboard", go: "Go to Home" }],
  [/notif|\bbell\b|\bnews\b|what'?s new/, { text: "News from Dave is behind the bell. A number on it means there is something new." }],
  [/sign ?out|log ?out/, { text: "“Sign out” is at the bottom of the menu." }],
  [/setting/, { text: "Settings has your profile, the theme, the text size and what Home shows.", href: "/dashboard/settings", go: "Open Settings" }],
  [/\bapps?\b|store|pick|remove|rename/, { text: "On the Apps page you pick the ones you're looking forward to. Home then shows when they're planned and which package has them all.", href: "/dashboard/store", go: "Open Apps" }],
  [/\b(hi|hello|hey|yo|good (morning|afternoon|evening))\b/, { text: "Hello! What are you looking for?" }],
  [/thank|great|awesome|cool/, { text: "Happy to help." }],
];
export const LOST: Answer = { text: "I don't know that one. I can help with your invite link, badges, the apps, Dev Journey, the chat and Settings." };
/** Ready to press. */
export const ASKS = ["How do I get a Dev Pass?", "When do the apps come out?", "How do I invite friends?", "Can I move things on Home?"];

export const answer = (question: string) => ANSWERS.find(([about]) => about.test(question.toLowerCase()))?.[1] ?? LOST;
