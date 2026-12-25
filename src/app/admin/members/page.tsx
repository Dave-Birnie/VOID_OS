import { AdminPage } from "@/components/admin/Page";
import { createClient } from "@/lib/supabase/server";
import { MembersManager } from "@/components/MembersManager";
import type { UserProfile } from "@/lib/supabase/client";

export const metadata = { title: "Members" };

export default async function AdminMembersPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select(
      "id, email, full_name, role, has_dev_pass, ai_subscription_active, monthly_token_limit, monthly_tokens_used, extra_token_credits"
    )
    .order("created_at", { ascending: false });
  const members = (data as UserProfile[]) ?? [];

  return (
    <AdminPage title="Members" about="A Dev Pass opens the locked dev logs and the chat with you. It is not a Kickstarter reward.">
      <div className="mt-6">
        <MembersManager members={members} />
      </div>
    </AdminPage>
  );
}
