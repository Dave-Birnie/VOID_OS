// A blog article kept in the repo. It goes live by itself once publishAt has
// passed (see src/lib/blog.ts), so articles can be scheduled weeks ahead.
export interface Article {
  slug: string;
  title: string;
  publishAt: string; // ISO time, UTC
  emoji: string;
  tags: string[];
  seoDescription: string;
  excerpt: string;
  body: string; // Markdown, as supported by src/lib/markdown.ts
}
