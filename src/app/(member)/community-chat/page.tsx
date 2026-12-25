import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUserAndProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { MemberChat, type ChatMessage } from "@/components/MemberChat";
import { PassMeter } from "@/components/member/PassMeter";

export const metadata: Metadata = {
  title: "Chat with Dave",
  description: "A private line to the person who builds VOID OS, for members.",
  alternates: { canonical: "/community-chat" },
  openGraph: { title: "Chat with Dave, who builds VOID OS", description: "A private line to the person who builds VOID OS, for members.", url: "/community-chat", type: "website" },
};

export default async function ChatPage() {
  const { user, profile } = await getUserAndProfile(), supabase = await createClient();
  if (!user) redirect("/login?next=/community-chat");
  // Only their own conversation, for an admin too: the others are in the admin inbox.
  const { data } = await supabase.from("community_messages").select("id, message, is_admin_reply, created_at").eq("thread_user_id", user.id).order("created_at", { ascending: false }).limit(200);
  const messages = ((data as ChatMessage[]) ?? []).reverse();
  // Whoever already has a conversation can go on with it, also without a pass (see actions.ts).
  const open = !!profile?.has_dev_pass || profile?.role === "admin" || messages.length > 0;

  return (
    <div className="m-narrow">
      <div className="m-top">
        <div>
          <h1>Chat with Dave</h1>
          <p>A private line to the person who builds VOID OS. Only you and Dave can read it.</p>
        </div>
      </div>
      {open ? <MemberChat messages={messages} /> : <PassMeter what="write to Dave" />}
    </div>
  );
}
