// Small windows: where the clicked project card was on screen, so the project
// page can grow a real card from that spot into its banner (ProjectPage.tsx).

/** Wide layout (sidebar with the cartridge); below it, one column. */
export const WIDE_QUERY = "(min-width: 1000px)";

let origin: DOMRect | null = null;

export function setCardOrigin(rect: DOMRect) {
  origin = rect;
}

const preloaded = new Set<string>();

/** Starts downloading a banner image before its page opens (hover / press on a
 *  card), so it is ready sooner for the CRT boot. Videos are left alone. */
export function preloadBanner(src: string | undefined) {
  if (!src || /\.(mp4|webm)$/i.test(src) || preloaded.has(src)) return;
  preloaded.add(src);
  const img = new Image();
  img.decoding = "async";
  img.src = src;
}

/** Returns the stored position once, then forgets it. */
export function takeCardOrigin() {
  const r = origin;
  origin = null;
  return r;
}
