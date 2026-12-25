/** The address of the player for a YouTube link, however it was copied: a watch page, a short, a live stream or youtu.be. */
export function youtubePlayer(link: string | null | undefined): string | null {
  try {
    const url = new URL((link ?? "").trim()), host = url.hostname.replace(/^(www|m)\./, ""), parts = url.pathname.split("/").filter(Boolean);
    const id = host === "youtu.be" ? parts[0]
      : host === "youtube.com" || host === "youtube-nocookie.com" ? (["embed", "shorts", "live", "v"].includes(parts[0]) ? parts[1] : url.searchParams.get("v")) : null;
    return id && /^[\w-]{6,20}$/.test(id) ? "https://www.youtube.com/embed/" + id : null;
  } catch {
    return null;
  }
}
