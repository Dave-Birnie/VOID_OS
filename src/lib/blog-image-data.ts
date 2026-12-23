// Only ordinary raster images are accepted for marketing media. No SVG or HTML.
export const MAX_BLOG_IMAGE_BYTES = 1_500_000;
export function imageMime(bytes: Uint8Array): string | null {
  if (bytes.length < 12 || bytes.length > MAX_BLOG_IMAGE_BYTES) return null;
  const b = bytes;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if ([137,80,78,71,13,10,26,10].every((v,i) => b[i] === v)) return "image/png";
  if (String.fromCharCode(...b.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...b.slice(8, 12)) === "WEBP") return "image/webp";
  return null;
}
export const mediaKey = (id: string) => "blog-image:" + id;
export const validMediaId = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id);
