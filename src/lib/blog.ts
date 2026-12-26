import { supabase } from "@/lib/supabase/anonymous";
import { isSupabaseConfigured } from "@/lib/supabase/config";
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
  publish_at?: string | null;
}

export const publicationDate = (post: BlogPost) => post.publish_at || post.created_at;

function dueArticles(now = Date.now()): BlogPost[] {
  return ARTICLES.filter((a) => Date.parse(a.publishAt) <= now).map((a) => ({
    id: `article-${a.slug}`, slug: a.slug, title: a.title, excerpt: a.excerpt,
    cover_emoji: a.emoji, content_md: a.body, tags: a.tags, seo_description: a.seoDescription,
    published: true, created_at: a.publishAt, updated_at: a.publishAt, publish_at: a.publishAt,
  }));
}

const fields = "id,slug,title,excerpt,cover_emoji,content_md,tags,seo_description,published,created_at,updated_at";
const missingScheduleColumn = (code?: string) => code === "42703" || code === "PGRST204";

export async function getPublishedPosts(columns = fields): Promise<BlogPost[]> {
  if (!isSupabaseConfigured()) return dueArticles();
  try {
    const { data, error } = await supabase.from("blog_posts")
      .select(columns + ",publish_at").eq("published", true)
      .or("publish_at.is.null,publish_at.lte." + new Date().toISOString());
    if (!error) {
      // The migration seeds all originals in the same transaction that creates
      // publish_at. Afterward, DB rows are authoritative, including deletion.
      return ((data || []) as unknown as BlogPost[]).sort((a,b) => Date.parse(publicationDate(b)) - Date.parse(publicationDate(a)));
    }
    if (!missingScheduleColumn(error.code)) return [];
    // Compatibility before the migration only. Outages never resurrect
    // removed or unpublished repository articles once migrated.
    const old = await supabase.from("blog_posts").select(columns).eq("published", true);
    if (old.error) return [];
    const posts = (old.data || []) as unknown as BlogPost[];
    const taken = new Set(posts.map(p => p.slug));
    return [...posts, ...dueArticles().filter(p => !taken.has(p.slug))].sort((a,b) => Date.parse(publicationDate(b)) - Date.parse(publicationDate(a)));
  } catch { return []; }
}

/** The titles of the newest articles, without loading what is in them. */
export async function getLatestPosts(many: number) {
  return (await getPublishedPosts("slug,title,created_at")).slice(0, many).map((p) => ({ slug: p.slug, title: p.title, at: publicationDate(p) }));
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  return (await getPublishedPosts()).find(post => post.slug === slug) || null;
}
