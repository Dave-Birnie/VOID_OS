import Link from "next/link";
import { getUserAndProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { friendsText, getBadges, getFriends } from "@/lib/userApps";
import { DEV_PASS_AT } from "@/lib/referralTiers";

/** How far someone is from a Dev Pass, for the pages that need one. */
export async function PassMeter({ what }: { what: string }) {
  const { user, profile } = await getUserAndProfile();
  if (!user) return null;
  const supabase = await createClient(), friends = await getFriends(supabase, { id: user.id, handle: profile?.handle, role: profile?.role }, getBadges(supabase, user.id));
  return (
    <section className="m-box mb-5" style={{ height: "auto" }}>
      <h2 className="m-h">Get a Dev Pass to {what}</h2>
      <p className="mt-2">You get one when {DEV_PASS_AT} friends join with your link. It isn&apos;t a Kickstarter reward: backers get their own updates, app walkthrough videos and feature previews.</p>
      <div className="m-track mt-4" role="img" aria-label={`${friendsText(friends)} of ${DEV_PASS_AT}`}><i style={{ width: `${Math.min(1, friends.count / DEV_PASS_AT) * 100}%` }} /></div>
      <div className="m-row mt-3 justify-between"><span>{friends.count}{!friends.exact && " or more"} of {DEV_PASS_AT} friends so far</span><Link href="/dashboard#unlock-path" className="m-btn main">Get my invite link</Link></div>
    </section>
  );
}
