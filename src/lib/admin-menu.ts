import { cache } from "react";
import type { Numbers } from "@/components/admin/places";
import { createClient } from "@/lib/supabase/server";

const MONTH = 30 * 86_400_000;
type Message = { thread_user_id: string; is_admin_reply: boolean | null; created_at: string };

/** The members who wrote last in their conversation, in the last 30 days: they wait for an answer. */
export function waiting(messages: readonly Message[], now = Date.now()): Set<string> {
  const last = new Map<string, Message>();
  for (const m of messages) if (!(Date.parse(last.get(m.thread_user_id)?.created_at ?? "") > Date.parse(m.created_at))) last.set(m.thread_user_id, m);
  return new Set([...last.values()].filter((m) => !m.is_admin_reply && Date.parse(m.created_at) > now - MONTH).map((m) => m.thread_user_id));
}

/** How many rows a table has. null when it can't be read, for example because it isn't there. */
export async function countOf(table: string): Promise<number | null> {
  const { count, error } = await (await createClient()).from(table).select("*", { count: "exact", head: true });
  return error ? null : count ?? 0;
}

/** The numbers in the menu. Asked once for each visit, however many parts of the page need them. */
export const menuNumbers = cache(async (): Promise<Numbers> => {
  const supabase = await createClient();
  const [{ data: waitlist }, members, beta, { data: messages }] = await Promise.all([
    supabase.rpc("void_waitlist_count"),
    countOf("profiles"),
    countOf("void_beta_interest"),
    supabase.from("community_messages").select("thread_user_id, is_admin_reply, created_at").gte("created_at", new Date(Date.now() - MONTH).toISOString()).order("created_at", { ascending: false }).limit(1000),
  ]);
  return { waitlist, members, beta, waiting: messages && waiting(messages).size };
});
