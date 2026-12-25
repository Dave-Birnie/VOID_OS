import { AdminPage } from "@/components/admin/Page";
import { createClient } from "@/lib/supabase/server";
import { DevlogPublisher } from "@/components/DevlogPublisher";

export const metadata = { title: "Dev Journey" };
export const dynamic = "force-dynamic";

type DevlogRow = {
  id: string;
  title: string;
  slug: string;
  youtube_url: string | null;
  is_locked: boolean;
  created_at: string;
};

export default async function AdminDevlogsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("devlogs")
    .select("id, title, slug, youtube_url, is_locked, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <AdminPage title="Dev Journey" about="Write what you built this week. A locked dev log only opens for people with a Dev Pass.">
      <div className="mt-6">
        <DevlogPublisher devlogs={(data as DevlogRow[]) ?? []} />
      </div>
    </AdminPage>
  );
}
