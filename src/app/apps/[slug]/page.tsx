import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, ChevronLeft } from "lucide-react";
import { MarketingHeader } from "@/components/MarketingHeader";
import { MarketingFooter } from "@/components/MarketingFooter";
import { LookPicture } from "@/components/Look";
import { Showcase } from "@/components/Showcase";
import { WaitlistForm } from "@/components/Waitlist";
import { FIRST_LAUNCH } from "@/lib/campaign";
import { DEMOS, RECORDED } from "@/lib/demos";
import { PACKAGES, PRODUCT_FEATURES, getProductFeature, type ProductFeature } from "@/lib/marketingCatalog";
import { siteConfig } from "@/lib/site";
import "../../home.css";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return PRODUCT_FEATURES.map((feature) => ({ slug: feature.slug })); }
export const dynamicParams = false;

const isLater = (f: ProductFeature) => f.status === "Expected in 2027";
/** Which packages an app comes with, and when. */
const place = (f: ProductFeature) => !isLater(f) ? "First release, in every software package" : PACKAGES[1].features.includes(f) ? "Later, in Full, Complete and Premium" : "Later, in Complete and Premium";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const feature = getProductFeature((await params).slug);
  if (!feature) return { title: "Feature not found" };
  const description = `${feature.description} In testing${isLater(feature) ? ", expected in 2027" : `, planned for the ${FIRST_LAUNCH} if funded`}.`;
  return {
    title: feature.name + " – " + feature.label, description, alternates: { canonical: "/apps/" + feature.slug },
    openGraph: { title: feature.name + " | VOID OS", description, url: "/apps/" + feature.slug, images: [siteConfig.ogImage] },
    twitter: { title: feature.name + " | VOID OS", description, images: [siteConfig.ogImage] },
  };
}
export default async function AppDetailPage({ params }: Props) {
  const feature = getProductFeature((await params).slug);
  if (!feature) notFound();
  const demo = DEMOS[feature.slug], page = siteConfig.url + "/apps/" + feature.slug, film = siteConfig.url + "/demos/" + feature.slug;
  const data = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "VOID OS", item: siteConfig.url },
      { "@type": "ListItem", position: 2, name: "Apps", item: siteConfig.url + "/apps" },
      { "@type": "ListItem", position: 3, name: feature.name, item: page },
    ] },
    { "@context": "https://schema.org", "@type": "VideoObject", name: `${feature.name} in VOID OS`, description: demo.steps.map((s) => s[2]).join(" "), thumbnailUrl: film + ".webp", contentUrl: film + ".mp4", uploadDate: RECORDED, duration: `PT${Math.round(demo.seconds)}S` },
  ];
  return (
    <div className="site home min-h-screen flex flex-col">
      <div className="home-sky" aria-hidden="true"><i /><i /></div>
      <MarketingHeader />
      <main id="main-content" className="flex-1 w-full">
        <Showcase apps={[{ slug: feature.slug, name: feature.name, label: feature.label, ai: feature.ai, demo }]} after={<div className="w-full max-w-xl"><p className="mb-3 text-zinc-300"><b className="text-white">VOID OS is coming to Kickstarter.</b> We&apos;ll email you when it opens.</p><WaitlistForm /></div>}>
          <Link href="/apps" className="inline-flex min-h-[44px] gap-1 items-center text-purple-300 hover:text-white text-sm"><ChevronLeft className="w-4 h-4" aria-hidden="true" />All apps</Link>
          <p className="show-tags mt-2"><span className="test">In testing</span><span>{feature.ai}</span><span>{place(feature)}</span></p>
          <h1 className="mt-4 text-4xl sm:text-6xl font-black text-white tracking-tight leading-[1.05]">{feature.name}</h1>
          <p className="mt-2 text-xl font-bold text-purple-300">{feature.label}</p>
          <p className="show-lead">{feature.description}</p>
        </Showcase>
        <section className="max-w-[1240px] mx-auto px-5 pb-12">
          <h2 className="small text-2xl font-black text-white">What it does in the test build</h2>
          <ul className="grid md:grid-cols-3 gap-4 mt-5">{feature.highlights.map((highlight) => <li key={highlight} className="flex items-start gap-3 rounded-2xl border border-zinc-800 bg-void-card/60 p-5 text-zinc-200 leading-relaxed"><CheckCircle2 className="w-5 h-5 mt-0.5 text-void-cyan shrink-0" aria-hidden="true" />{highlight}</li>)}</ul>
          <p className="mt-4 text-sm text-zinc-400 leading-relaxed max-w-3xl">{isLater(feature) ? "Planned for a later stage, expected in 2027. What it does, when it comes out and what needs AI are not final." : `Part of version one, planned for the ${FIRST_LAUNCH} if the campaign is funded. Details may change before release.`}</p>
        </section>
        {feature.image && <figure className="max-w-[1240px] mx-auto px-5 pb-12">
          <LookPicture dark={feature.image.dark} light={feature.image.light} alt={feature.image.alt} width={feature.image.width} height={feature.image.height} decoding="async" className="w-full h-auto rounded-2xl border border-zinc-800" />
          <figcaption className="mt-3 text-sm text-zinc-400">On a computer. A real screen of a test build, with sample data.</figcaption>
        </figure>}
        <section className="max-w-[1240px] mx-auto px-5 pb-16"><h2 className="small text-2xl font-black text-white">Works well with</h2><div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">{feature.connects.map((slug) => { const related = getProductFeature(slug); if (!related) return null; return <Link key={slug} href={"/apps/" + slug} className="rounded-2xl border border-zinc-800 p-5 bg-void-card/60 hover:border-purple-500 group"><h3 className="text-lg font-bold text-white flex items-center justify-between gap-3">{related.name}<ArrowRight className="w-4 h-4 text-purple-300 group-hover:text-white" aria-hidden="true" /></h3><p className="text-zinc-400 mt-1 leading-relaxed">{related.label}</p></Link>; })}</div></section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      </main>
      <MarketingFooter />
    </div>
  );
}
