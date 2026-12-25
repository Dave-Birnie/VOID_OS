import { AdminPage } from "@/components/admin/Page";
import { createClient } from "@/lib/supabase/server";
import { serializeInspirations } from "@/lib/inspirations";
import { InspirationsEditor } from "@/components/InspirationsEditor";

export const metadata = { title: "Inspirations" };
export const dynamic = "force-dynamic";

export default async function AdminInspirationsPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("site_content").select("body").eq("key", "inspirations").maybeSingle();
  // Preload with the built-in library so the format is self-documenting.
  const body = data?.body && data.body.trim() ? data.body : serializeInspirations();

  return (
    <AdminPage title="Inspirations" about={<>One of these verses and quotes is on every member&apos;s home page each day. Write one on each line: <span className="text-void-cyan">VERSE:</span> or <span className="text-void-cyan">QUOTE:</span>, the words, and who they are from.</>}>
      <div className="mt-6 max-w-3xl">
        <InspirationsEditor initialBody={body} />
      </div>
    </AdminPage>
  );
}
