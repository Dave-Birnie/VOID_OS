# Marketing site features

The public marketing site is now focused exclusively on the self-hosted Kickstarter launch. The community sign-in, existing account and database functions remain unchanged.

- /apps shows a short recording of every app, grouped by Kickstarter package (Builder, Full, Complete); /apps/[slug] is generated from src/lib/marketingCatalog.ts. Every app is labelled "In testing", with its AI needs and when it is planned.
- /kickstarter is the prelaunch explanation, referral milestones and reward preview. Every price (in Canadian dollars), the campaign goal, the Fan benefits and the dates live in src/lib/campaign.ts, and pages must take them from there; the final price, delivery, launch date and scope belong to Kickstarter. The Watch-the-Dev Portal is not a reward in any tier. No checkout occurs here.
- NEXT_PUBLIC_KICKSTARTER_URL is optional; only an HTTPS Kickstarter domain is used. Missing or invalid values fall back to the marketing campaign page, never a fake pledge link.
- The recordings are public/demos/<slug>.mp4 (H.264, 800 × 1200, no sound, 10 to 21 seconds) with a still picture in <slug>.webp. Their length and their steps (the problem, what you do, the result) are in src/lib/demos.ts. They show the real test build on a phone with a made-up person's data. When part of a recording is set up for it, such as Brain Dump's AI answer, say so in that demo's "staged" text.
- src/components/Showcase.tsx plays them: one at a time, only while on screen, with a Pause button that holds on the whole page. People who ask for less motion or less data, or whose browser won't start a clip, get the still picture, the steps as text and a Play button.
- /privacy says in plain words what the site keeps about people, why, and how to have it deleted. It must stay true: when the site starts keeping or sending something new, change src/app/privacy/page.tsx and its date first, then the lists in tests/privacy.test.cjs. The address people write to is privacyEmail in src/lib/site.ts.
- What a browser may do on the site is in src/lib/security-headers.js: which scripts run, which services a page may talk to, and that no other site can show this one inside its own page. Pages built in advance get the plain rules from next.config.js. Sign-in, member, admin and profile pages are made for each visit and get the strict ones from src/middleware.ts. When the site has to load or send something new, add its address there first and name the company on /privacy. A new page that is made for each visit goes in MADE_PER_VISIT and in the middleware's list. Links from the public pages to sign-in and the member pages are ordinary <a> links, so those pages load fresh under their own rules.
- Computer and phone screenshots for the home page, the articles and the dashboard are in public/screens.
- Blog and scheduling behavior are separate; these marketing changes do not touch the CMS schema or publish articles.

Verification: npm run build; npx tsc --noEmit; node --test tests/marketing-content.test.cjs tests/demos.test.cjs tests/privacy.test.cjs tests/security.test.cjs.

