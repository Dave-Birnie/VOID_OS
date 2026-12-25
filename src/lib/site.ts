// Central site configuration used for SEO metadata, structured data,
// sitemap, and robots. Set NEXT_PUBLIC_SITE_URL in the environment to the
// canonical production domain; the fallback points at the live Vercel domain
// so metadata resolves to a real URL even if the env var is missing.
export const siteConfig = {
  name: "VOID OS",
  shortName: "VOID OS",
  tagline: "Level Up in Real Life",
  description:
    "VOID OS is a self-hosted, gamified Life OS for your tasks, goals, faith, focus and health. Buy it once, run it on your own hosting and get two years of updates. AI is optional.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://www.voidos.io").replace(/\/$/, ""),
  // Raise the number when the picture changes: sites that show shared links keep the old one by address.
  ogImage: "/og-image.png?v=2",
  locale: "en_CA",
  keywords: [
    "VOID OS",
    "gamified life OS",
    "habit tracker",
    "self-hosted habit tracker",
    "productivity app",
    "ADHD productivity",
    "data sovereignty",
    "PHP habit tracker",
    "self-hosted life OS",
    "life management software",
    "gamified productivity",
    "BYOK AI",
    "Daily Ops",
    "Battle Board",
    "3amCEO",
  ],
  creator: "3amCEO",
  // The address on the privacy page, for people who want to see, correct or delete their details.
  privacyEmail: "hello@davidbirnie.com",
  twitter: "@3amCEO",
} as const;

export type SiteConfig = typeof siteConfig;
