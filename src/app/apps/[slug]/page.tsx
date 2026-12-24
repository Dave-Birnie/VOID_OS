import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, ChevronLeft, Sparkles } from "lucide-react";
import { MarketingHeader } from "@/components/MarketingHeader";
import { MarketingFooter } from "@/components/MarketingFooter";
import { ProductScreenshot, getProductScreenshot } from "@/components/ProductScreenshot";
import { BrainDumpDemo } from "@/components/BrainDumpDemo";
import { PRODUCT_FEATURES, getProductFeature } from "@/lib/marketingCatalog";
import { siteConfig } from "@/lib/site";
type Props = { params: { slug: string } };
export function generateStaticParams() { return PRODUCT_FEATURES.map((feature) => ({ slug: feature.slug })); }
export const dynamicParams = false;
export function generateMetadata({ params }: Props): Metadata {
  const feature = getProductFeature(params.slug);
  if (!feature) return { title: "Feature not found" };
  const image = getProductScreenshot(feature);
  return {
    title: feature.name + " – " + feature.label, description: feature.description, alternates: { canonical: "/apps/" + feature.slug },
    openGraph: { title: feature.name + " | VOID OS", description: feature.description, url: "/apps/" + feature.slug, ...(image ? { images: [{ url: image.src, alt: image.alt }] } : {}) },
    twitter: { title: feature.name + " | VOID OS", description: feature.description, ...(image ? { images: [image.src] } : {}) },
  };
}
export default function AppDetailPage({ params }: Props) {
  const feature = getProductFeature(params.slug);
  if (!feature) notFound();
  const hasVisual = Boolean(getProductScreenshot(feature));
  const breadcrumb = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "VOID OS", item: siteConfig.url },
    { "@type": "ListItem", position: 2, name: "Apps", item: siteConfig.url + "/apps" },
    { "@type": "ListItem", position: 3, name: feature.name, item: siteConfig.url + "/apps/" + feature.slug },
  ] };
  return (
    <div className="min-h-screen flex flex-col">
      <MarketingHeader/>
      <main id="main-content" className="flex-1 w-full">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-10">
          <Link href="/apps" className="inline-flex gap-1 items-center text-purple-300 hover:text-white text-sm"><ChevronLeft className="w-4 h-4" aria-hidden="true"/>All apps</Link>
          <div className={"grid gap-9 mt-5 items-start " + (hasVisual ? "lg:grid-cols-2" : "")}>
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2"><span className="text-xs font-mono font-bold text-void-cyan uppercase tracking-wider">{feature.pillar}</span><span className="text-xs rounded-full border border-zinc-700 text-zinc-300 px-3 py-1">{feature.status}</span><span className="text-xs rounded-full border border-purple-500/30 bg-purple-950/30 px-3 py-1 text-purple-300">{feature.ai}</span></div>
              <h1 className="mt-5 text-4xl sm:text-5xl font-black text-white tracking-tight">{feature.name}</h1><p className="mt-3 text-xl font-bold text-purple-300">{feature.label}</p><p className="mt-5 text-base leading-relaxed text-zinc-300">{feature.description}</p>
              <div className="rounded-2xl border border-zinc-800 bg-void-card/60 p-5 sm:p-6 mt-8"><h2 className="text-xl font-bold text-white">{feature.status === "Expected in 2027" ? "What we're planning" : "Highlights"}</h2><ul className="mt-4 space-y-4">{feature.highlights.map((highlight) => <li key={highlight} className="flex items-start gap-3 text-sm text-zinc-300 leading-relaxed"><CheckCircle2 className="w-5 h-5 text-void-cyan shrink-0" aria-hidden="true" />{highlight}</li>)}</ul></div>
              <p className="mt-4 text-xs text-zinc-400 leading-relaxed">{feature.status === "Expected in 2027" ? "Planned for a later stage in 2027, released only as testing passes. Scope, delivery, AI requirements and availability are not final." : "Part of the planned first release, targeting the end of February 2027 if Kickstarter is successfully funded and testing passes. Dates are not guaranteed and product details may evolve before release."}</p>
              <Link href="/kickstarter#waitlist" className="inline-flex gap-2 items-center px-5 py-3 min-h-[48px] mt-6 rounded-xl bg-gradient-to-r from-void-purple to-indigo-600 text-white font-bold text-sm">Join the launch waitlist <ArrowRight className="w-4 h-4" aria-hidden="true"/></Link>
            </div>
            <ProductScreenshot feature={feature}/>
          </div>
        </div>
        {feature.slug === "brain-dump" && <BrainDumpDemo detail/>}
        <section className="max-w-6xl mx-auto px-4 md:px-6 py-9"><div className="text-void-cyan text-xs font-bold font-mono tracking-widest uppercase flex items-center gap-2"><Sparkles className="w-4 h-4" aria-hidden="true"/>Connected tools</div><h2 className="text-2xl font-black text-white mt-2">Works alongside</h2><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">{feature.connects.map((slug) => {const related = getProductFeature(slug); if (!related) return null; return <Link key={slug} href={"/apps/" + slug} className="rounded-xl border border-zinc-800 p-4 bg-void-card/60 hover:border-purple-500/60 group"><h3 className="text-lg font-bold text-white flex items-center justify-between gap-3">{related.name}<ArrowRight className="w-4 h-4 text-purple-300 group-hover:text-white" aria-hidden="true"/></h3><p className="text-zinc-400 text-sm mt-2 leading-relaxed">{related.label}</p></Link>;})}</div></section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, "\\u003c") }}/>
      </main>
      <MarketingFooter/>
    </div>
  );
}

