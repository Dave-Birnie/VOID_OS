import { AdminPage } from "@/components/admin/Page";
import { waiting } from "@/lib/admin-menu";
import { createClient } from "@/lib/supabase/server";
import { InboxManager, type Thread } from "@/components/InboxManager";

export const metadata = { title: "Inbox" };

type Msg = {
  id: string;
  thread_user_id: string;
  user_name: string;
  message: string;
  is_admin_reply: boolean;
  created_at: string;
};

export default async function AdminInboxPage() {
  const supabase = await createClient();
  const { data: msgs } = await supabase
    .from("community_messages")
    .select("id, thread_user_id, user_name, message, is_admin_reply, created_at")
    .order("created_at", { ascending: true });
  const messages = (msgs as Msg[]) ?? [], toAnswer = waiting(messages);

  const ids = Array.from(new Set(messages.map((m) => m.thread_user_id)));
  let profiles: { id: string; full_name: string | null; email: string | null }[] = [];
  if (ids.length) {
    const { data } = await supabase.from("profiles").select("id, full_name, email").in("id", ids);
    profiles = data ?? [];
  }
  const pmap = new Map(profiles.map((p) => [p.id, p]));

  const threads: Thread[] = ids
    .map((id) => {
      const tmsgs = messages.filter((m) => m.thread_user_id === id);
      const p = pmap.get(id);
      return {
        userId: id,
        name: p?.full_name || p?.email || "Member",
        email: p?.email || "",
        messages: tmsgs.map(({ id, user_name, message, is_admin_reply, created_at }) => ({
          id,
          user_name,
          message,
          is_admin_reply,
          created_at,
        })),
        lastAt: tmsgs[tmsgs.length - 1]?.created_at || "",
        waiting: toAnswer.has(id),
      };
    })
    .sort((a, b) => (a.lastAt < b.lastAt ? 1 : -1));

  return (
    <AdminPage title="Inbox" about="What members wrote to you. Each of them has a conversation of their own, and only sees that one.">
      <div className="mt-6">
        <InboxManager threads={threads} />
      </div>
    </AdminPage>
  );
}
