"use server";

import { revalidatePath } from "next/cache";
import { getUserAndProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type SettingsResult = { ok: boolean; error?: string };

// Every form here hands over what it said before as well (useActionState), so it also works before the page's scripts do.
type Before = SettingsResult | null;
const NOT_NOW = "That didn't save. Try again in a moment.";
const text = (form: FormData, name: string, max: number) => String(form.get(name) ?? "").trim().slice(0, max) || null;

/** Changes the profile of the person who is signed in, and shows it on the page they're on. */
async function change(patch: Record<string, unknown>): Promise<SettingsResult & { taken?: boolean }> {
  const { user } = await getUserAndProfile();
  if (!user) return { ok: false, error: "You're not signed in any more. Load the page again." };
  const { data, error } = await (await createClient()).from("profiles").update(patch).eq("id", user.id).select("id");
  if (error || !data?.length) return { ok: false, error: NOT_NOW, taken: error?.code === "23505" };
  revalidatePath("/dashboard"); // The page they are on, with its menu, comes back with the answer.
  return { ok: true };
}

export async function saveAppearance(_before: Before, form: FormData): Promise<SettingsResult> {
  const theme = form.get("theme") as string, size = form.get("font_size") as string;
  if (!["dark", "light", "void"].includes(theme) || !["s", "m", "l"].includes(size)) return { ok: false, error: NOT_NOW };
  return change({ theme, font_size: size });
}

/** Which daily words show at the top of Home. */
export async function saveTodayPrefs(_before: Before, form: FormData): Promise<SettingsResult> {
  const { user } = await getUserAndProfile();
  const { data } = await (await createClient()).from("profiles").select("app_settings").eq("id", user?.id ?? "").single();
  if (!data) return { ok: false, error: NOT_NOW }; // The other settings in there must not be lost.
  return change({ app_settings: { ...(data.app_settings as object | null), today: { verses: form.get("verses") === "on", quotes: form.get("quotes") === "on" } } });
}

export async function saveAccount(_before: Before, form: FormData): Promise<SettingsResult> {
  return change({ nickname: text(form, "nickname", 40) });
}

/** Everything on someone's public page, except the picture. */
export async function saveProfile(_before: Before, form: FormData): Promise<SettingsResult> {
  const handle = text(form, "handle", 40)?.toLowerCase() ?? null;
  if (handle && !/^[a-z0-9_]{3,20}$/.test(handle)) return { ok: false, error: "A handle has 3 to 20 letters, numbers or underscores." };
  const link = (name: string) => { const v = text(form, name, 200); return v && !/^https?:\/\//i.test(v) ? `https://${v}` : v; };

  const { taken, ...result } = await change({
    full_name: text(form, "full_name", 80), handle, tagline: text(form, "tagline", 80), bio: text(form, "bio", 400), location: text(form, "location", 60),
    website_url: link("website_url"), x_url: link("x_url"), github_url: link("github_url"), youtube_url: link("youtube_url"),
    show_on_leaderboard: form.get("show_on_leaderboard") === "on",
  });
  if (taken) return { ok: false, error: "That handle is already taken. Try another one." };
  if (result.ok) {
    const { user } = await getUserAndProfile();
    await (await createClient()).rpc("evaluate_badges", { p_user: user!.id }); // A handle and a whole profile can earn badges.
  }
  return result;
}

/** Keeps the address of a new picture. The browser has already sent the picture itself to the store. */
export async function saveAvatar(address: string): Promise<SettingsResult> {
  const url = String(address ?? "").trim().slice(0, 400);
  if (!/^https?:\/\//i.test(url)) return { ok: false, error: NOT_NOW };
  return change({ avatar_url: url });
}
