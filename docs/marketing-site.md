# Marketing site features

The public marketing site is now focused exclusively on the self-hosted Kickstarter launch. The community sign-in, existing account and database functions remain unchanged.

- /apps is the public app directory; /apps/[slug] is generated from src/lib/marketingCatalog.ts. It clearly distinguishes core, planned first release and roadmap concepts and labels AI requirements.
- /kickstarter is the prelaunch explanation, referral milestones and reward preview. Every price (in Canadian dollars), the campaign goal, the Fan benefits and the dates live in src/lib/campaign.ts, and pages must take them from there; the final price, delivery, launch date and scope belong to Kickstarter. The Watch-the-Dev Portal is not a reward in any tier. No checkout occurs here.
- NEXT_PUBLIC_KICKSTARTER_URL is optional; only an HTTPS Kickstarter domain is used. Missing or invalid values fall back to the marketing campaign page, never a fake pledge link.
- The Brain Dump walkthrough is silent, illustrative, starts when it comes into view, can pause/replay and gives a static end-state for reduced motion. It does not call the app or write tasks. Its examples and review copy mirror the observed test build.
- Real existing demo screenshots are in public/screens. Optional new verified screenshots may be included under gideon.webp, brain-dump.webp, field-base.webp and word-and-spirit.webp in that directory; unprovided files are not requested or presented as screenshots. For a verified CMS-hosted media URL, update the matching image field in src/lib/marketingCatalog.ts and provide accurate alt text.
- Blog and scheduling behavior are separate; these marketing changes do not touch the CMS schema or publish articles.

Verification: npm run build; npx tsc --noEmit; node --test tests/marketing-content.test.cjs.

