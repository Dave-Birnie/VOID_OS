import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { matchesImageMime, imageUploadError, MAX_BLOG_IMAGE_BYTES, mediaKey } from "@/lib/blog-image-data";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  if (!(await requireAdmin()).ok) return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  // Marketing media is intentionally public. Use the same admin-only write
  // permissions as existing site_content, and keep public assets size-limited.
  try {
    const length = Number(request.headers.get("content-length") || 0);
    if (length > MAX_BLOG_IMAGE_BYTES + 10000) return NextResponse.json({ error: "Image is too large (1.5 MB maximum)." }, { status: 413 });
    const file = (await request.formData()).get("image");
    if (!(file instanceof Blob)) return NextResponse.json({ error: "Choose an image." }, { status: 400 });
    const validationError = imageUploadError(file);
    if (validationError) return NextResponse.json({ error: validationError }, { status: 400 });
    const bytes = Buffer.from(await file.arrayBuffer());
    const mime = matchesImageMime(bytes, file.type);
    if (!mime) return NextResponse.json({ error: "Use a valid PNG, JPEG, WebP or GIF image." }, { status: 400 });
    const id = randomUUID();
    const client = await createClient();
    const { error } = await client.from("site_content").insert({
      key: mediaKey(id),
      body: JSON.stringify({ mime, base64: bytes.toString("base64") }),
    });
    if (error) return NextResponse.json({ error: "Could not store image. Try a hosted HTTPS image URL instead." }, { status: 500 });
    return NextResponse.json({ url: "/blog/media/" + id });
  } catch {
    return NextResponse.json({ error: "Unable to upload image." }, { status: 400 });
  }
}
