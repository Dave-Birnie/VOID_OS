"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** Keeps the order of the boxes on Home and which ones are hidden. */
export async function saveBoard(order: string[], hidden: string[]) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const ids = (list: unknown) => (Array.isArray(list) ? list.filter((x) => typeof x === "string" && x.length < 40).slice(0, 30) : []);

  const { data } = await supabase.from("profiles").select("app_settings").eq("id", user.id).single();
  if (!data) return; // Nothing to add it to, and the other settings in there must not be lost.
  const settings = (data.app_settings as Record<string, unknown>) ?? {};
  await supabase.from("profiles").update({ app_settings: { ...settings, board: { order: ids(order), hidden: ids(hidden) } } }).eq("id", user.id);
  revalidatePath("/dashboard");
}
