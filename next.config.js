const { MADE_PER_VISIT, EVERYWHERE, browserRules } = require("./src/lib/security-headers.js");

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      { source: "/(.*)", headers: EVERYWHERE },
      // Pages built in advance can't carry a code made up per visit, so the scripts written into them all run.
      // The other pages get the strict rules from src/middleware.ts.
      {
        source: `/((?!(?:${MADE_PER_VISIT.join("|")})(?:/|$)).*)`,
        headers: [{ key: "Content-Security-Policy", value: browserRules("'unsafe-inline'") }],
      },
    ];
  },
};

module.exports = nextConfig;
