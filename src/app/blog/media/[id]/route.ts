import { supabase } from "@/lib/supabase/anonymous";
import { mediaKey, validMediaId, imageMime } from "@/lib/blog-image-data";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!validMediaId(id)) return new Response(null, { status: 404 });
  const { data, error } = await supabase.from("site_content")
    .select("body").eq("key", mediaKey(id)).maybeSingle();
  if (error || !data?.body) return new Response(null, { status: 404 });
  try {
    const stored = JSON.parse(data.body);
    const bytes = Buffer.from(stored.base64, "base64");
    const mime = imageMime(bytes);
    if (!mime || mime !== stored.mime) return new Response(null, { status: 404 });
    return new Response(new Uint8Array(bytes), { headers: {
      "Content-Type": mime, "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
    }});
  } catch { return new Response(null, { status: 404 }); }
}
