import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { claimReferral } from "@/lib/claim-referral";
import { passIsOver, type SignInError } from "@/lib/sign-in-words";
import { createBrowserSupabase } from "./client";
import { supabaseAnonKey, supabaseUrl } from "./config";

// Choosing a new password, by way of a link in an email.
//
// The link has to work on any phone or computer, also when another one asked for it. The site's usual client (client.ts)
// only opens links that its own browser asked for, so this has a client of its own. That one keeps nothing in the
// browser and signs nobody in: the new password does.
let own: SupabaseClient | undefined;
const client = () => (own ??= createClient(supabaseUrl, supabaseAnonKey, {
  auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "void-password" },
}));

/** Sends the email. Supabase answers the same whether there is an account for the address or not. */
export async function sendPasswordLink(email: string): Promise<SignInError | null> {
  const { error } = await client().auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + "/password" });
  return error;
}

/** Whose account the pass from the link opens. */
export async function openPass(pass: string): Promise<{ email: string } | "too late" | SignInError> {
  try {
    // Only the pass itself is kept, not the key that renews it. So an hour after the link was pressed, it's over.
    const { data, error } = await client().auth.setSession({ access_token: pass, refresh_token: "not-kept" });
    if (error) return passIsOver(error) ? "too late" : error;
    return data.user?.email ? { email: data.user.email } : "too late";
  } catch {
    return "too late"; // A piece of the link is missing.
  }
}

/** Saves the new password and signs this browser in with it. Everywhere else, the account is signed out. */
export async function saveNewPassword(email: string, password: string): Promise<{ signedIn: boolean } | "too late" | SignInError> {
  const { error } = await client().auth.updateUser({ password });
  if (error) return passIsOver(error) ? "too late" : error;
  // The usual client first clears away an old sign-in that has just ended, and then gets the new one.
  const usual = createBrowserSupabase();
  await usual.auth.getSession().catch(() => null);
  const { error: closed } = await usual.auth.signInWithPassword({ email, password });
  await Promise.all([closed ? null : claimReferral(), client().auth.signOut({ scope: "local" }).catch(() => null)]);
  return { signedIn: !closed };
}
