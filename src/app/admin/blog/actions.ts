"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { safeImageUrl, writeBlogMedia } from "@/lib/blog-media";
import { createClient } from "@/lib/supabase/server";

export type BlogResult = { ok: boolean; error?: string };

function slugify(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function revalidateBlog(slug?: string) {
  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  if (slug) revalidatePath(`/blog/${slug}`);
}

// Create or update a post. Edits are matched by original_slug so the slug
// itself can change. Admin-only; RLS enforces the same at the DB layer.
export async function savePost(formData: FormData): Promise<BlogResult> {
  const gate = await requireAdmin();
  if (!gate.ok) return { ok: false, error: "Not authorized." };

  const title = ((formData.get("title") as string) ?? "").trim();
  if (!title) return { ok: false, error: "Title is required." };

  const originalSlug = ((formData.get("original_slug") as string) ?? "").trim();
  const slug = ((formData.get("slug") as string) ?? "").trim() || slugify(title);
  const tags = ((formData.get("tags") as string) ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const coverUrl = String(formData.get("cover_url") || "").trim();
  if (coverUrl && !safeImageUrl(coverUrl)) return { ok: false, error: "Use an HTTPS or site-relative image URL." };
  const coverAlt = String(formData.get("cover_alt") || "").trim();
  if (coverUrl && !coverAlt) return { ok: false, error: "Describe the featured image for accessibility." };

  const schedule = String(formData.get("publish_at") || "").trim();
  if (schedule && !Number.isFinite(Date.parse(schedule))) return { ok: false, error: "Invalid publication date." };
  const row = {
    ...(formData.has("publish_at") ? { publish_at: schedule ? new Date(schedule).toISOString() : null } : {}),
    slug,
    title,
    excerpt: ((formData.get("excerpt") as string) ?? "").trim() || null,
    cover_emoji: ((formData.get("cover_emoji") as string) ?? "").trim() || "📝",
    tags,
    seo_description: ((formData.get("seo_description") as string) ?? "").trim() || null,
    content_md: writeBlogMedia(String(formData.get("content_md") || ""), coverUrl, coverAlt),
    published: formData.get("published") === "true",
  };

  const supabase = await createClient();
  const { error } = originalSlug
    ? await supabase.from("blog_posts").update(row).eq("slug", originalSlug)
    : await supabase.from("blog_posts").insert(row);
  if (error) return { ok: false, error: error.message };

  revalidateBlog(slug);
  if (originalSlug && originalSlug !== slug) revalidateBlog(originalSlug);
  return { ok: true };
}

export async function deletePost(formData: FormData): Promise<BlogResult> {
  const gate = await requireAdmin();
  if (!gate.ok) return { ok: false, error: "Not authorized." };

  const slug = formData.get("slug") as string;
  if (!slug) return { ok: false, error: "Missing slug." };

  const supabase = await createClient();
  const { error } = await supabase.from("blog_posts").delete().eq("slug", slug);
  if (error) return { ok: false, error: error.message };

  revalidateBlog(slug);
  return { ok: true };
}

export async function togglePublish(formData: FormData): Promise<BlogResult> {
  const gate = await requireAdmin();
  if (!gate.ok) return { ok: false, error: "Not authorized." };

  const slug = formData.get("slug") as string;
  const published = formData.get("published") === "true";
  if (!slug) return { ok: false, error: "Missing slug." };

  const supabase = await createClient();
  const { error } = await supabase.from("blog_posts").update({ published }).eq("slug", slug);
  if (error) return { ok: false, error: error.message };

  revalidateBlog(slug);
  return { ok: true };
}

// Import an editorial batch as drafts only, without overwriting existing CMS
// content or re-introducing a published article under a duplicate slug.
export async function importSeoDrafts(): Promise<BlogResult & { count?: number }> {
  if (!(await requireAdmin()).ok) return { ok: false, error: "Not authorized." };
  const { default: drafts } = await import("@/content/cms-drafts.json");
  const supabase = await createClient();
  const rows = drafts.map(p => ({
    slug: p.slug, title: p.title, excerpt: p.excerpt, cover_emoji: p.emoji,
    content_md: p.body, tags: p.tags, seo_description: p.seoDescription, published: false,
  }));
  const { data, error } = await supabase.from("blog_posts")
    .upsert(rows, { onConflict: "slug", ignoreDuplicates: true }).select("slug");
  if (error) return { ok: false, error: error.message };
  revalidateBlog();
  return { ok: true, count: data?.length || 0 };
}
