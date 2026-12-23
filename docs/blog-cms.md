# Blog CMS rollout

The featured image and article-image editor work with the existing CMS schema. Images may be HTTPS URLs or site-relative paths. File uploads accept JPEG, PNG, WebP (up to 1.5 MB), create unique immutable public image URLs using the existing admin-writable site_content table, and are served with verified image types and nosniff headers. Only upload public-safe marketing images: uploaded image URLs are public even if a post is still a draft. Preview and alt text are available in the editor; uploaded images are not automatically deleted when removed from an article, since another article might reuse them. The existing emoji remains the fallback. For high-volume media, migrate to dedicated object storage later.

The six new SEO articles can be added using **Import 6 SEO drafts**. It skips existing slugs and never publishes the batch.

## Schedule and import existing articles

Apply `supabase/migrations/20261223211209_blog_scheduling_and_original_articles.sql` to the **marketing website's Supabase database** (not the PHP Builder database). This is a transactional, idempotent migration that adds publish_at, inserts the original 15 article rows with exact content and dates, leaves any existing slug untouched, and adds a restrictive SELECT policy for published/due rows. Until applied, the website retains its legacy code-article behavior, and Blog CMS shows a scheduling setup notice.

Before applying, confirm the live database has public.blog_posts, a unique slug constraint, public.is_admin(), and the usual blog policies. Back up the existing table using the approved database tooling. In the SQL editor, run the complete migration in one transaction. Verify admin lists all 15 originals plus existing CMS posts, and anonymous public queries only return currently due published rows. A future scheduled article must remain absent from both the blog list and its direct URL until due.

After deployment, edit a migrated article, change its scheduled date to the future, and verify that it vanishes from the public index, detail, and sitemap. Restore its original schedule or leave it at the approved new date. Unpublishing/deleting an imported article cannot revive the old source-code version.

## Tests

`node tests/blog-media.test.cjs` exercises safe URLs, cover metadata, Markdown links/images and raster signature checks. `npm run build` checks compilation, types and route generation. The scheduling migration has also been exercised against a local PostgreSQL-compatible fixture with two existing posts and anonymous/admin readers, including repeated migration, moving the date to the future, and unpublishing.
