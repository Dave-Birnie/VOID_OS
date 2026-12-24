"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Save, Trash2, Eye, EyeOff, FileText } from "lucide-react";
import { readBlogMedia, safeImageUrl } from "@/lib/blog-media";
import { BLOG_IMAGE_ACCEPT, clipboardImage, imageUploadError } from "@/lib/blog-image-data";
import type { BlogPost } from "@/lib/blog";
import { savePost, deletePost, togglePublish, importSeoDrafts } from "@/app/admin/blog/actions";

type Draft = {
  slug: string;
  title: string;
  excerpt: string;
  cover_emoji: string;
  cover_url: string;
  cover_alt: string;
  tags: string;
  seo_description: string;
  content_md: string;
  published: boolean;
  publish_at: string;
};

const emptyDraft: Draft = {
  slug: "",
  title: "",
  excerpt: "",
  cover_emoji: "📝",
  cover_url: "",
  cover_alt: "",
  tags: "",
  seo_description: "",
  content_md: "",
  published: false,
  publish_at: "",
};

function localDateTime(iso?: string | null) {
  if (!iso) return "";
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0,16);
}

export function BlogAdmin({ posts, scheduleAvailable, loadError }: { posts: BlogPost[]; scheduleAvailable: boolean; loadError?: string }) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [status, setStatus] = useState<{ kind: "ok" | "err"; msg: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [inlineAlt, setInlineAlt] = useState("");
  const [inlineUrl, setInlineUrl] = useState("");
  const bodyRef = React.useRef<HTMLTextAreaElement>(null);

  const insertImage = (url: string, alt: string) => {
    const clean = safeImageUrl(url);
    if (!clean || !alt.trim()) {
      setStatus({ kind: "err", msg: "Enter a valid image URL and a description." });
      return;
    }
    // Encode parentheses in URLs to avoid breaking Markdown image syntax.
    const syntax = "\n\n![" + alt.trim().replace(/[\[\]\r\n]/g, " ") + "](" +
      clean.replace(/\(/g, "%28").replace(/\)/g, "%29") + ")\n\n";
    const start = bodyRef.current?.selectionStart ?? draft.content_md.length;
    const end = bodyRef.current?.selectionEnd ?? start;
    setDraft(d => ({ ...d, content_md: d.content_md.slice(0, start) + syntax + d.content_md.slice(end) }));
    setInlineUrl("");
    setInlineAlt("");
  };

  const uploadImage = async (file: File | undefined, featured: boolean) => {
    if (!file || uploading || busy) return;
    const validationError = imageUploadError(file);
    if (validationError) {
      setStatus({ kind: "err", msg: validationError });
      return;
    }
    setUploading(true);
    setStatus(null);
    try {
      const form = new FormData();
      form.set("image", file);
      const res = await fetch("/api/admin/blog-media", { method: "POST", body: form });
      const result = await res.json();
      if (!res.ok || !result.url) throw new Error(result.error || "Upload failed.");
      if (featured) setDraft(d => ({ ...d, cover_url: result.url }));
      else setInlineUrl(result.url);
      setStatus({ kind: "ok", msg: featured ? "Featured image uploaded. Add its description before saving." : "Article image uploaded. Add its description and select Insert image at cursor." });
    } catch (err) {
      setStatus({ kind: "err", msg: err instanceof Error ? err.message : "Upload failed." });
    } finally { setUploading(false); }
  };

  const pasteImage = (event: React.ClipboardEvent<HTMLElement>, featured: boolean, allowText = false) => {
    const file = clipboardImage(event.clipboardData);
    if (!file && allowText) return; // Normal Markdown and URL paste in the editor is unchanged.
    event.preventDefault();
    if (!file) {
      setStatus({ kind: "err", msg: "Copy an image or screenshot first, then paste here. For a link, use the Image URL field." });
      return;
    }
    if (uploading || busy) {
      setStatus({ kind: "err", msg: "Wait for the current upload or save to finish, then paste again." });
      return;
    }
    void uploadImage(file, featured);
  };

  const startNew = () => {
    setDraft(emptyDraft);
    setInlineUrl("");
    setInlineAlt("");
    setEditingSlug(null);
    setStatus(null);
  };

  const startEdit = (p: BlogPost) => {
    const media = readBlogMedia(p.content_md || "");
    setDraft({
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt || "",
      cover_emoji: p.cover_emoji || "📝",
      cover_url: media.coverUrl,
      cover_alt: media.coverAlt,
      tags: (p.tags || []).join(", "),
      seo_description: p.seo_description || "",
      content_md: media.body,
      published: p.published,
      publish_at: localDateTime(p.publish_at),
    });
    setInlineUrl("");
    setInlineAlt("");
    setEditingSlug(p.slug);
    setStatus(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const save = async () => {
    if (!draft.title) {
      setStatus({ kind: "err", msg: "Title is required." });
      return;
    }
    setBusy(true);
    setStatus(null);
    const fd = new FormData();
    if (editingSlug) fd.set("original_slug", editingSlug);
    fd.set("slug", draft.slug);
    fd.set("title", draft.title);
    fd.set("excerpt", draft.excerpt);
    fd.set("cover_emoji", draft.cover_emoji);
    fd.set("cover_url", draft.cover_url);
    fd.set("cover_alt", draft.cover_alt);
    fd.set("tags", draft.tags);
    fd.set("seo_description", draft.seo_description);
    fd.set("content_md", draft.content_md);
    fd.set("published", String(draft.published));
    if (scheduleAvailable) fd.set("publish_at", draft.publish_at ? new Date(draft.publish_at).toISOString() : "");

    const res = await savePost(fd);
    setBusy(false);
    if (res.ok) {
      startNew();
      setStatus({ kind: "ok", msg: `Saved “${draft.title}”.` });
      router.refresh();
    } else {
      setStatus({ kind: "err", msg: res.error ?? "Could not save." });
    }
  };

  const toggle = async (p: BlogPost) => {
    const fd = new FormData();
    fd.set("slug", p.slug);
    fd.set("published", String(!p.published));
    await togglePublish(fd);
    router.refresh();
  };

  const remove = async (p: BlogPost) => {
    if (!window.confirm(`Delete “${p.title}”? This cannot be undone.`)) return;
    const fd = new FormData();
    fd.set("slug", p.slug);
    const res = await deletePost(fd);
    if (res.ok) {
      if (editingSlug === p.slug) startNew();
      router.refresh();
    } else {
      setStatus({ kind: "err", msg: res.error ?? "Could not delete." });
    }
  };

  return (
    <div className="min-h-screen bg-void-black text-slate-100 font-mono">
      <main id="main-content" className="max-w-5xl mx-auto px-4 md:px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <Link href="/admin" className="inline-flex items-center gap-1.5 text-xs text-void-purple hover:text-white">
            <ArrowLeft className="w-4 h-4" /> Admin
          </Link>
          <h1 className="text-lg font-black text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-void-purple" /> Blog CMS
          </h1>
        </div>

        {status && (
          <div
            role={status.kind === "err" ? "alert" : "status"}
            className={`mb-4 px-4 py-2.5 rounded-xl text-xs border ${
              status.kind === "ok"
                ? "bg-emerald-950/30 border-emerald-500/40 text-emerald-300"
                : "bg-red-950/30 border-red-500/40 text-red-300"
            }`}
          >
            {status.msg}
          </div>
        )}

        {loadError && <p role="alert" className="mb-4 text-xs text-red-300">Unable to load posts: {loadError}</p>}
        {!scheduleAvailable && <p className="mb-4 rounded-lg border border-amber-700 p-3 text-xs text-amber-200">The original 15 scheduled articles are still in the repository. Apply the blog scheduling migration to bring them into this CMS and enable scheduling. Existing CMS posts can still be edited.</p>}
        <div className="mb-4 flex items-center gap-3">
          <button type="button" disabled={busy || uploading} onClick={async () => {
            setBusy(true);
            try {
              const result = await importSeoDrafts();
              setStatus(result.ok
                ? { kind: "ok", msg: "Imported " + result.count + " new SEO drafts. Existing posts were preserved." }
                : { kind: "err", msg: result.error || "Import failed." });
              if (result.ok) router.refresh();
            } catch { setStatus({ kind: "err", msg: "Import failed." }); }
            finally { setBusy(false); }
          }} className="px-3 py-2 rounded-lg border border-void-purple text-xs text-white">Import 6 SEO drafts</button>
          <span className="text-xs text-zinc-400">Adds the new editorial batch as unpublished posts.</span>
        </div>
        {/* Editor */}
        <div className="bg-void-card/60 border border-zinc-800 rounded-2xl p-5 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-white">{editingSlug ? "Edit post" : "New post"}</h2>
            <button disabled={busy || uploading} onClick={startNew} className="text-[11px] text-zinc-400 hover:text-white flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> New
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label className="md:col-span-2 block">
              <span className="text-[10px] text-zinc-400 uppercase">Title</span>
              <input
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-black border border-zinc-800 text-xs text-white min-h-[40px]"
                placeholder="Post title"
              />
            </label>
            <label className="block">
              <span className="text-[10px] text-zinc-400 uppercase">Emoji</span>
              <input
                value={draft.cover_emoji}
                onChange={(e) => setDraft({ ...draft, cover_emoji: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-black border border-zinc-800 text-xs text-white min-h-[40px]"
                placeholder="📝"
              />
            </label>
            <label className="md:col-span-2 block">
              <span className="text-[10px] text-zinc-400 uppercase">Slug</span>
              <input
                value={draft.slug}
                onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-black border border-zinc-800 text-xs text-white min-h-[40px]"
                placeholder="auto-generated from title if blank"
              />
            </label>
            <label className="block">
              <span className="text-[10px] text-zinc-400 uppercase">Tags (comma)</span>
              <input
                value={draft.tags}
                onChange={(e) => setDraft({ ...draft, tags: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-black border border-zinc-800 text-xs text-white min-h-[40px]"
                placeholder="productivity, self-hosting"
              />
            </label>
            <label className="md:col-span-3 block">
              <span className="text-[10px] text-zinc-400 uppercase">Excerpt</span>
              <input
                value={draft.excerpt}
                onChange={(e) => setDraft({ ...draft, excerpt: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-black border border-zinc-800 text-xs text-white min-h-[40px]"
                placeholder="One-line summary shown on the blog index"
              />
            </label>
            <label className="md:col-span-3 block">
              <span className="text-[10px] text-zinc-400 uppercase">SEO description</span>
              <input
                value={draft.seo_description}
                onChange={(e) => setDraft({ ...draft, seo_description: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-black border border-zinc-800 text-xs text-white min-h-[40px]"
                placeholder="Meta description for search engines (~150 chars)"
              />
            </label>
            <div className="md:col-span-3 rounded-xl border border-zinc-800 p-4 space-y-3">
              <h3 className="text-xs font-bold text-white">Featured image</h3>
              <p className="text-[11px] text-zinc-400">Shown on the blog card, article and social previews. Only upload images intended for public use. PNG, JPEG, WebP or GIF, up to 1.5 MB. Avoid rapidly flashing animations.</p>
              <label className="block text-xs">Image URL
                <input value={draft.cover_url} onChange={e => setDraft({ ...draft, cover_url: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-lg bg-black border border-zinc-800 text-xs" placeholder="https://… or upload below" />
              </label>
              <input aria-label="Upload featured image" type="file" accept={BLOG_IMAGE_ACCEPT} disabled={uploading || busy}
                className="block text-xs w-full" onChange={e => { void uploadImage(e.target.files?.[0], true); e.target.value = ""; }} />
              <label className="block text-xs">Paste featured image
                <textarea aria-describedby="featured-paste-help" rows={2} value="" onChange={() => {}} disabled={uploading || busy}
                  onPaste={e => pasteImage(e, true)}
                  className="mt-1 w-full resize-none rounded-lg border border-dashed border-zinc-600 bg-black px-3 py-2 text-xs focus:border-void-purple focus:outline-none focus:ring-2 focus:ring-void-purple/50"
                  placeholder="Click here, then paste the copied image" />
              </label>
              <p id="featured-paste-help" className="text-[11px] text-zinc-400">Copy a screenshot or image, then press Ctrl+V (Windows) or Command+V (Mac) here. Add alt text after uploading.</p>
              <label className="block text-xs">Image description (alt text)
                <input value={draft.cover_alt} onChange={e => setDraft({ ...draft, cover_alt: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-lg bg-black border border-zinc-800 text-xs" placeholder="Describe what the image shows" />
              </label>
              {safeImageUrl(draft.cover_url) && (
                <div className="space-y-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={safeImageUrl(draft.cover_url)!} alt={draft.cover_alt || "Featured image preview"} className="max-h-56 max-w-full rounded-lg object-contain" referrerPolicy="no-referrer"/>
                  <button type="button" onClick={() => setDraft(d => ({ ...d, cover_url: "", cover_alt: "" }))} className="text-xs text-red-300">Remove featured image</button>
                </div>
              )}
            </div>
            <div className="md:col-span-3 rounded-xl border border-zinc-800 p-4 space-y-2">
              <h3 className="text-xs font-bold text-white">Insert an image into the article</h3>
              <p className="text-[11px] text-zinc-400">PNG, JPEG, WebP or GIF, up to 1.5 MB. Images are publicly accessible after upload.</p>
              <label className="block text-xs">Image URL
                <input value={inlineUrl} onChange={e => setInlineUrl(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-lg bg-black border border-zinc-800 text-xs" placeholder="https://… or upload below" />
              </label>
              <input type="file" aria-label="Upload article image" accept={BLOG_IMAGE_ACCEPT} disabled={uploading || busy}
                className="block w-full text-xs" onChange={e => { void uploadImage(e.target.files?.[0], false); e.target.value = ""; }} />
              <label className="block text-xs">Paste article image
                <textarea aria-describedby="inline-paste-help" rows={2} value="" onChange={() => {}} disabled={uploading || busy}
                  onPaste={e => pasteImage(e, false)}
                  className="mt-1 w-full resize-none rounded-lg border border-dashed border-zinc-600 bg-black px-3 py-2 text-xs focus:border-void-purple focus:outline-none focus:ring-2 focus:ring-void-purple/50"
                  placeholder="Click here, then paste the copied image" />
              </label>
              <p id="inline-paste-help" className="text-[11px] text-zinc-400">Paste here or directly in the Markdown editor. Add alt text, then insert the uploaded image at the cursor. For an animated GIF, upload the original file if your clipboard converts it to a still image.</p>
              {safeImageUrl(inlineUrl) && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={safeImageUrl(inlineUrl)!} alt={inlineAlt || "Article image preview"} className="max-h-40 max-w-full rounded-lg object-contain" referrerPolicy="no-referrer" />
              )}
              <label className="block text-xs">Image description
                <input value={inlineAlt} onChange={e => setInlineAlt(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-lg bg-black border border-zinc-800 text-xs" />
              </label>
              <button type="button" disabled={uploading || busy} onClick={() => insertImage(inlineUrl, inlineAlt)} className="text-xs rounded-lg px-4 py-2 bg-void-purple text-white">Insert image at cursor</button>
              {uploading && <p className="text-xs text-zinc-400">Uploading…</p>}
            </div>
            <label className="md:col-span-3 block">
              <span className="text-[10px] text-zinc-400 uppercase">Content (Markdown)</span>
              <textarea
                ref={bodyRef}
                onPaste={e => pasteImage(e, false, true)}
                aria-describedby="inline-paste-help"
                value={draft.content_md}
                onChange={(e) => setDraft({ ...draft, content_md: e.target.value })}
                rows={12}
                className="mt-1 w-full px-3 py-2 rounded-lg bg-black border border-zinc-800 text-xs text-white leading-relaxed"
                placeholder={"# Heading\n\nWrite your post in **Markdown**."}
              />
            </label>
          </div>

          {scheduleAvailable && <label className="mt-4 block text-xs text-zinc-300">
            Publish date and time (your local timezone; leave empty to publish immediately)
            <input type="datetime-local" value={draft.publish_at} onChange={e => setDraft(d => ({ ...d, publish_at: e.target.value }))}
              className="block mt-1 rounded-lg bg-black border border-zinc-800 px-3 py-2 text-white" />
          </label>}
          <div className="mt-4 flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs text-zinc-300">
              <input
                type="checkbox"
                checked={draft.published}
                onChange={(e) => setDraft({ ...draft, published: e.target.checked })}
                className="w-4 h-4 rounded bg-black border-zinc-700 text-void-purple"
              />
              {scheduleAvailable && draft.publish_at ? "Published (visible when scheduled date arrives)" : "Published (visible on the public blog)"}
            </label>
            <button
              onClick={save}
              disabled={busy || uploading}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-void-purple to-void-blue text-white font-bold text-xs flex items-center gap-2 min-h-[44px] disabled:opacity-60"
            >
              <Save className="w-4 h-4" /> {busy ? "Saving…" : "Save post"}
            </button>
          </div>
        </div>

        {/* Post list */}
        <h2 className="text-sm font-bold text-white mb-3">Posts ({posts.length})</h2>
        <div className="space-y-2">
          {posts.length === 0 && <p className="text-xs text-zinc-500">No posts yet. Create one above.</p>}
          {posts.map((p) => (
            <div key={p.id} className="flex items-center gap-3 bg-void-card/40 border border-zinc-800 rounded-xl px-4 py-3">
              <span className="text-xl" aria-hidden="true">{p.cover_emoji || "📝"}</span>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-white truncate">{p.title}</div>
                <div className="text-[10px] text-zinc-500 truncate">/{p.slug}{p.publish_at ? " • " + new Date(p.publish_at).toLocaleString() : ""}</div>
              </div>
              <span
                className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase ${
                  p.published ? "bg-emerald-500/20 text-emerald-300" : "bg-zinc-800 text-zinc-400"
                }`}
              >
                {p.published ? (p.publish_at && Date.parse(p.publish_at) > Date.now() ? "Scheduled" : "Live") : "Draft"}
              </span>
              <button disabled={busy || uploading} onClick={() => toggle(p)} title={p.published ? "Unpublish" : "Publish"} aria-label={p.published ? "Unpublish" : "Publish"} className="p-1.5 text-zinc-400 hover:text-white">
                {p.published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              <button disabled={busy || uploading} onClick={() => startEdit(p)} className="text-[11px] text-void-cyan hover:underline">Edit</button>
              <button disabled={busy || uploading} onClick={() => remove(p)} title="Delete" aria-label="Delete post" className="p-1.5 text-zinc-400 hover:text-red-400">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
