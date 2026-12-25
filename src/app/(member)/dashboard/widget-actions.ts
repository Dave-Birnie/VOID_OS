"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { askAsVisitor } from "@/lib/supabase/visitor";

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

/** Puts the email address of their account on the Kickstarter waitlist, and keeps that they joined, so Home doesn't ask again. */
export async function joinWaitlist(): Promise<{ ok: boolean }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) redirect("/login");
  const { error } = await askAsVisitor("void_waitlist", { email: user.email.toLowerCase(), name: null }).catch(() => ({ error: { code: "no answer" } }));
  if (error && error.code !== "23505") return { ok: false }; // 23505: they are on the list already.

  const { data } = await supabase.from("profiles").select("app_settings").eq("id", user.id).single();
  if (data) await supabase.from("profiles").update({ app_settings: { ...(data.app_settings as object | null), waitlist: true } }).eq("id", user.id);
  return { ok: true }; // The page isn't loaded again here: the box would be gone before it can say that it worked.
}
