import { existsSync } from "node:fs";
import { join } from "node:path";
import type { ProductFeature } from "@/lib/marketingCatalog";

export function getProductScreenshot(feature: ProductFeature) {
  // Only show new screenshot slots when a real, verified asset has been added.
  // Without one, use the existing real demo dashboard fallback or no image.
  const optionalExists = feature.optionalImage && existsSync(join(process.cwd(), "public", feature.optionalImage.slice(1)));
  return optionalExists
    ? { src: feature.optionalImage!, alt: feature.name + " running in VOID OS", portrait: false, width: undefined, height: undefined }
    : feature.image;
}

export function ProductScreenshot({ feature, card = false }: { feature: ProductFeature; card?: boolean }) {
  const screen = getProductScreenshot(feature);
  if (!screen) return null;
  return (
    <figure className={"rounded-xl overflow-hidden bg-[#0c0b10] border border-zinc-800 " + (!card && screen.portrait ? "max-w-[370px] mx-auto w-full" : "")}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={screen.src} alt={screen.alt} loading="lazy" decoding="async" width={screen.width} height={screen.height}
        className={card ? "w-full aspect-video object-contain object-center" : "w-full h-auto max-h-[780px] object-contain"} />
      {!card && <figcaption className="border-t border-zinc-800 p-3 text-xs text-zinc-400">Real product screenshot from a development build using demo data. Layout may change before release.</figcaption>}
    </figure>
  );
}

