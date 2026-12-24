// Only ordinary raster images are accepted for marketing media. No SVG or HTML.
export const MAX_BLOG_IMAGE_BYTES = 1_500_000;
export const BLOG_IMAGE_MIME_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"] as const;
export const BLOG_IMAGE_ACCEPT = BLOG_IMAGE_MIME_TYPES.join(",");
const isSupportedImageType = (type: string) => BLOG_IMAGE_MIME_TYPES.some(mime => mime === type);
const isUnspecifiedType = (type: string) => !type || type === "application/octet-stream";

// Some browsers supply no MIME type for a copied file. The server still
// checks its signature, and rejects any explicit type that disagrees.
export function imageUploadError(file: Pick<File, "size" | "type">): string | null {
  if (!file.size) return "Choose a non-empty image.";
  if (file.size > MAX_BLOG_IMAGE_BYTES)
    return "Choose an image up to 1.5 MB (resize or export as WebP or GIF first).";
  if (!isUnspecifiedType(file.type) && !isSupportedImageType(file.type))
    return "Use a PNG, JPEG, WebP or GIF image.";
  return null;
}

export function matchesImageMime(bytes: Uint8Array, declaredType: string): string | null {
  const detected = imageMime(bytes);
  return detected && (isUnspecifiedType(declaredType) || detected === declaredType) ? detected : null;
}

export function clipboardImage(clipboard: Pick<DataTransfer, "files" | "items">): File | undefined {
  // Read files synchronously while the paste event exposes its clipboard data.
  // Do not inspect clipboard text/HTML or fetch remote images from a copied URL.
  const files = Array.from(clipboard.files || []);
  for (const item of Array.from(clipboard.items || [])) {
    if (item.kind !== "file") continue;
    const file = item.getAsFile();
    if (file) files.push(file);
  }
  return files.find(file => isSupportedImageType(file.type)) || files[0];
}
export function imageMime(bytes: Uint8Array): string | null {
  if (bytes.length < 12 || bytes.length > MAX_BLOG_IMAGE_BYTES) return null;
  const b = bytes;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if ([137,80,78,71,13,10,26,10].every((v,i) => b[i] === v)) return "image/png";
  if (String.fromCharCode(...b.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...b.slice(8, 12)) === "WEBP") return "image/webp";
  const signature = String.fromCharCode(...b.slice(0, 6));
  // GIF's header is followed by a 7-byte logical screen descriptor.
  if (b.length >= 13 && (signature === "GIF87a" || signature === "GIF89a") &&
      (b[6] || b[7]) && (b[8] || b[9])) return "image/gif";
  return null;
}
export const mediaKey = (id: string) => "blog-image:" + id;
export const validMediaId = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id);
