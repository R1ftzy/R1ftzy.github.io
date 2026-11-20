// Small windows: where the clicked project card was on screen, so the project
// page can grow a real card from that spot into its banner (ProjectPage.tsx).

/** Wide layout (sidebar with the cartridge); below it, one column. */
export const WIDE_QUERY = "(min-width: 1000px)";

let origin: DOMRect | null = null;

export function setCardOrigin(rect: DOMRect) {
  origin = rect;
}

/** Returns the stored position once, then forgets it. */
export function takeCardOrigin() {
  const r = origin;
  origin = null;
  return r;
}
