import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { TEXT_SIZE, THEME_IDS, type TextSize, type ThemeId } from "@/lib/theme";

// What the member pages need to know about the person who is signed in.

/** profiles.app_settings: how someone set up their dashboard, and their own names for apps. */
export type AppSettings = {
  app_names?: Record<string, string>;
  board?: { order: string[]; hidden: string[] };
  today?: { verses?: boolean; quotes?: boolean };
  /** They joined the Kickstarter waitlist from Home. */
  waitlist?: boolean;
  [key: string]: unknown;
};

/** The apps they picked. */
export async function getActiveAppIds(supabase: SupabaseClient, userId: string): Promise<Set<string>> {
  const { data } = await supabase.from("user_apps").select("app_id").eq("user_id", userId).eq("active", true);
  return new Set((data ?? []).map((r) => r.app_id as string));
}

export async function getAppSettings(supabase: SupabaseClient, userId: string): Promise<AppSettings> {
  const { data } = await supabase.from("profiles").select("app_settings").eq("id", userId).single();
  return ((data?.app_settings as AppSettings) ?? {}) as AppSettings;
}

export type Look = { theme: ThemeId; font_size: TextSize; nickname: string };
/** The theme, the text size and what they like to be called. Asked apart from the profile: without an answer the page still opens. */
export const getLook = cache(async (userId: string): Promise<Look> => {
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("theme, font_size, nickname").eq("id", userId).single();
  return { theme: THEME_IDS.includes(data?.theme) ? data!.theme : "dark", font_size: data?.font_size in TEXT_SIZE ? data!.font_size : "m", nickname: data?.nickname ?? "" };
});

/** Their badges, brought up to date first: the badge and when they got it. */
export async function getBadges(supabase: SupabaseClient, userId: string): Promise<Map<string, string>> {
  await supabase.rpc("evaluate_badges", { p_user: userId });
  const { data } = await supabase.from("user_badges").select("badge_id, earned_at").eq("user_id", userId).order("earned_at");
  return new Map((data ?? []).map((b) => [b.badge_id as string, b.earned_at as string]));
}

export type Friends = { count: number; exact: boolean };

/**
 * How many friends joined with their link. A member can only read their own profile in the database, so counting the
 * profiles they brought in gives 0 for everyone but an admin. The function behind the public pages may count them, and
 * it needs a handle. Without one, the invite badges say how many there are at least.
 */
export async function getFriends(supabase: SupabaseClient, person: { id: string; handle?: string | null; role?: string }, badges: Promise<Map<string, string>>): Promise<Friends> {
  if (person.handle) {
    const { data } = await supabase.rpc("get_public_profile", { p_handle: person.handle });
    const count = (data as { referral_count?: number } | null)?.referral_count;
    if (typeof count === "number") return { count, exact: true };
  }
  if (person.role === "admin") {
    const { count } = await supabase.from("profiles").select("id", { count: "exact", head: true }).eq("referred_by", person.id);
    if (typeof count === "number") return { count, exact: true };
  }
  const has = await badges, atLeast = has.has("legend") ? 10 : has.has("ambassador") ? 3 : has.has("recruiter") ? 1 : 0;
  return { count: atLeast, exact: atLeast === 0 };
}

/** "3 friends", "1 friend", or "3 friends or more" when the exact number isn't known. */
export const friendsText = ({ count, exact }: Friends) => `${count} ${count === 1 ? "friend" : "friends"}${exact ? "" : " or more"}`;
