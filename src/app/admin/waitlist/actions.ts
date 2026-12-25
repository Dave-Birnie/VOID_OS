"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

/** Takes somebody off the Kickstarter waitlist, for good. False when it didn't work. */
export async function takeOffWaitlist(email: string): Promise<boolean> {
  if (typeof email !== "string" || !(await requireAdmin()).ok) return false;
  const { data } = await (await createClient()).from("void_waitlist").delete().eq("email", email).select("email");
  revalidatePath("/admin/waitlist");
  return data?.length === 1;
}
