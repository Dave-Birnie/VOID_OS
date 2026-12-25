import { createClient } from "@/lib/supabase/server";
import { getUserAndProfile } from "@/lib/auth";
import { getLook, type AppSettings } from "@/lib/userApps";
import { SettingsClient } from "./SettingsClient";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { user } = await getUserAndProfile(), supabase = await createClient();
  const [look, { data: p }] = await Promise.all([
    getLook(user!.id),
    supabase.from("profiles").select("full_name, app_settings, avatar_url, handle, tagline, bio, location, website_url, x_url, github_url, youtube_url, show_on_leaderboard").eq("id", user!.id).single(),
  ]);
  // Empty fields here would look like an empty profile, and saving them would make it one.
  if (!p) return <div className="m-narrow"><h1>Settings</h1><p className="m-empty mt-5">Your settings can&apos;t be read right now. Try again in a moment.</p></div>;

  const today = (p.app_settings as AppSettings | null)?.today, text = (value: string | null) => value ?? "";
  return (
    <SettingsClient
      userId={user!.id}
      initial={{ email: text(user!.email ?? null), nickname: look.nickname, theme: look.theme, font_size: look.font_size, verses: today?.verses !== false, quotes: today?.quotes !== false }}
      profile={{
        avatar_url: p.avatar_url, full_name: text(p.full_name), handle: text(p.handle), tagline: text(p.tagline), bio: text(p.bio), location: text(p.location),
        website_url: text(p.website_url), x_url: text(p.x_url), github_url: text(p.github_url), youtube_url: text(p.youtube_url), show_on_leaderboard: p.show_on_leaderboard !== false,
      }}
    />
  );
}
