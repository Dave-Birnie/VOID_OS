"use server";

import { revalidatePath } from "next/cache";
import { getUserAndProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type ChatResult = { ok: boolean; error?: string };

// A member posts into their own private thread with Dave. RLS enforces that a
// non-admin can only ever write to their own thread. Starting one takes a Dev
// Pass; whoever already has a conversation can always go on with it.
export async function sendMemberMessage(formData: FormData): Promise<ChatResult> {
  const { user, profile } = await getUserAndProfile();
  if (!user) return { ok: false, error: "You're not signed in any more. Load the page again." };

  const message = ((formData.get("message") as string) ?? "").trim();
  if (!message) return { ok: false, error: "Write something first." };

  const supabase = await createClient();
  if (!profile?.has_dev_pass && profile?.role !== "admin") {
    const { count } = await supabase.from("community_messages").select("id", { count: "exact", head: true }).eq("thread_user_id", user.id);
    if (!count) return { ok: false, error: "The chat opens with a Dev Pass." };
  }
  const { error } = await supabase.from("community_messages").insert({
    user_id: user.id,
    thread_user_id: user.id,
    user_name: profile?.full_name || user.email || "Member",
    message: message.slice(0, 4000),
    is_admin_reply: false,
  });
  if (error) return { ok: false, error: "That didn't send. Try again in a moment." };

  revalidatePath("/community-chat");
  return { ok: true };
}
