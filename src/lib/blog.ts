import { supabase } from "@/lib/supabase/client";
import { ARTICLES } from "@/content";

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  cover_emoji: string | null;
  content_md: string;
  tags: string[] | null;
  seo_description: string | null;
  published: boolean;
  created_at: string;
  updated_at: string;
}

// Articles kept in the repo (src/content), shown once their publish time has
// passed. The blog pages rebuild hourly, so one appears within about an hour.
function dueArticles(now = Date.now()): BlogPost[] {
  return ARTICLES.filter((a) => Date.parse(a.publishAt) <= now).map((a) => ({
    id: `article-${a.slug}`,
    slug: a.slug,
    title: a.title,
    excerpt: a.excerpt,
    cover_emoji: a.emoji,
    content_md: a.body,
    tags: a.tags,
    seo_description: a.seoDescription,
    published: true,
    created_at: a.publishAt,
    updated_at: a.publishAt,
  }));
}

// All fetches are wrapped so a Supabase outage (or a build environment without
// Supabase env vars configured) still shows the scheduled articles.
async function getDatabasePosts(): Promise<BlogPost[]> {
  try {
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false });
    if (error) return [];
    return (data as BlogPost[]) || [];
  } catch {
    return [];
  }
}

// Posts from the blog CMS plus scheduled articles, newest first. A CMS post
// replaces an article with the same slug.
export async function getPublishedPosts(): Promise<BlogPost[]> {
  const posts = await getDatabasePosts();
  const taken = new Set(posts.map((p) => p.slug));
  return [...posts, ...dueArticles().filter((a) => !taken.has(a.slug))].sort(
    (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)
  );
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const article = dueArticles().find((a) => a.slug === slug) ?? null;
  try {
    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", slug)
      .eq("published", true)
      .single();
    if (error) return article;
    return (data as BlogPost) || article;
  } catch {
    return article;
  }
}
