import { attachReferral } from "@/app/referral-actions";

/** Counts a kept invite code for the friend who sent it, once the person who got it is signed in, and then forgets it. */
export async function claimReferral() {
  try {
    const ref = localStorage.getItem("void_ref");
    if (!ref) return;
    const res = await attachReferral(ref);
    if (res.ok) localStorage.removeItem("void_ref");
  } catch {
    /* referral attribution is best-effort */
  }
}
