const { MADE_PER_VISIT, EVERYWHERE, browserRules } = require("./src/lib/security-headers.js");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      { source: "/waitlist", destination: "/kickstarter", permanent: false }, // Short enough to say in a video.
      { source: "/beta", destination: "/kickstarter", permanent: true }, // There are no beta testers.
      // The link that confirms an email address ends on the home page when Supabase doesn't know a better one.
      ...["code", "error_code"].map((key) => ({ source: "/", has: [{ type: "query", key }], destination: "/login", permanent: false })),
    ];
  },
  async headers() {
    return [
      { source: "/(.*)", headers: EVERYWHERE },
      // Pages built in advance can't carry a code made up per visit, so the scripts written into them all run.
      // The other pages get the strict rules from src/proxy.ts.
      {
        source: `/((?!(?:${MADE_PER_VISIT.join("|")})$).*)`,
        headers: [{ key: "Content-Security-Policy", value: browserRules("'unsafe-inline'") }],
      },
    ];
  },
};

module.exports = nextConfig;
