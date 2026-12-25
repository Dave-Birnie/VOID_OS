// What inviting friends unlocks. The numbers are the ones in evaluate_badges() in the database, which is what gives a
// member the badge and the perk: tests/member-area.test.cjs compares the two.

export interface ReferralTier {
  count: number;
  name: string;
  emoji: string;
  perk: string;
}

export const REFERRAL_TIERS: ReferralTier[] = [
  { count: 1, name: "Recruiter", emoji: "📣", perk: "The Recruiter badge" },
  { count: 3, name: "Ambassador", emoji: "🌟", perk: "The Ambassador badge, and early access to new apps" },
  { count: 5, name: "Founding Backer", emoji: "👑", perk: "Founding Backer status and its badge" },
  { count: 10, name: "Backstage", emoji: "🎬", perk: "A Dev Pass: every dev log, and a private chat with Dave" },
];

/** How many friends open Dev Journey and the chat. */
export const DEV_PASS_AT = REFERRAL_TIERS[REFERRAL_TIERS.length - 1].count;

/** Where someone is on the way: the last step they reached, and the next one. */
export function referralStanding(count: number) {
  return { current: REFERRAL_TIERS.filter((t) => count >= t.count).pop() ?? null, next: REFERRAL_TIERS.find((t) => count < t.count) ?? null };
}
