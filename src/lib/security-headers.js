// What a browser may do on this site. Browsers enforce these rules themselves. They are the second lock, for when
// something bad ever gets into a page: no script from elsewhere, no talking to other services, no forms that post
// to another site, and no other site can show this one inside its own page.
//
// next.config.js sends them with the pages that are built in advance. src/proxy.ts sends the strict version
// with the pages that are made for each visit (sign-in, members, admin, profiles): there, a script written into the
// page only runs when it carries the code made up for that one visit.
//
// When the site has to load or send something new, add its address here first, and name the company on /privacy.
// tests/security.test.cjs keeps this file, src/proxy.ts and the pages in step.

// Every page that is made for each visit ([^/]+ is the part that changes). An address without a page doesn't belong
// here: "page not found" is built in advance.
const MADE_PER_VISIT = [
  "admin",
  "admin/analytics",
  "admin/beta",
  "admin/blog",
  "admin/copilot",
  "admin/devlogs",
  "admin/inbox",
  "admin/inspirations",
  "admin/members",
  "admin/shoutouts",
  "admin/transcripts",
  "admin/waitlist",
  "community-chat",
  "dashboard",
  "dashboard/settings",
  "dashboard/store",
  "dev-journey",
  "leaderboard",
  "login",
  "password",
  "u/[^/]+",
];

// The script in src/app/layout.tsx that sets the saved theme, by its fingerprint.
const THEME_SCRIPT = "'sha256-0PEmFMEEtWHw3PloQSNFNjO6BI0yyGDb05YU3cMEKco='";

/** @param {string} pageScripts which scripts written into the page itself may run */
function browserRules(pageScripts) {
  let database = "";
  try {
    database = " " + new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").origin;
  } catch {
    // Supabase isn't set up here, so there is nothing to allow.
  }
  return [
    "default-src 'self'",
    // Has to come before script-src-attr: Next.js takes the code for the visit from the first rule that starts with script-src.
    `script-src 'self' ${pageScripts}` + (process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""),
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    // Articles may show pictures from any https address.
    `img-src 'self' data: blob: https:${database}`,
    `connect-src 'self'${database}`,
    "frame-src https://www.youtube.com https://youtube.com https://www.youtube-nocookie.com",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

// Sent with everything, files included.
const EVERYWHERE = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

module.exports = { MADE_PER_VISIT, THEME_SCRIPT, browserRules, EVERYWHERE };
