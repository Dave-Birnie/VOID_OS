import { AdminPage } from "@/components/admin/Page";
import { createClient } from "@/lib/supabase/server";
import { ShoutoutDispatcher } from "@/components/ShoutoutDispatcher";
import type { Shoutout } from "@/lib/supabase/client";

export const metadata = { title: "Shoutouts" };
export const dynamic = "force-dynamic";

export default async function AdminShoutoutsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("shoutouts")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <AdminPage title="Shoutouts">
      <div className="mt-6 max-w-3xl">
        <ShoutoutDispatcher shoutouts={(data as Shoutout[]) ?? []} />
      </div>
    </AdminPage>
  );
}
