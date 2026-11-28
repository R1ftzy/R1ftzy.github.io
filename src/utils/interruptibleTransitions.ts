// Lets you click while a page transition is still playing.
//
// During a view transition the browser shows snapshots on top of the page and
// sends every click to <html>, so links do nothing until the transition ends.
// This ends the running transition as soon as you press, then passes the click
// on to the link (or button) under the pointer.

import { WIDE_QUERY } from "./cardOrigin";

let current: ViewTransition | null = null;
let skipped: ViewTransition | null = null;

// Navbar links on small windows: a quick fade instead of the cards morphing
// between pages (index.css: html.vt-page); snapshotting all the cards is slow
// on phones. Wide windows keep the morph. Set on click, used by the next transition.
let pageSwitch = false;
export function markPageSwitch() {
  if (window.matchMedia(WIDE_QUERY).matches) return;
  pageSwitch = true;
  setTimeout(() => (pageSwitch = false), 1000); // if no transition follows the click
}

export function installInterruptibleTransitions() {
  const start = document.startViewTransition?.bind(document);
  if (!start) return; // browser without view transitions: nothing to do

  document.startViewTransition = ((arg: Parameters<typeof start>[0]) => {
    // the class must be on before the old page is captured
    const quick = pageSwitch;
    pageSwitch = false;
    if (quick) document.documentElement.classList.add("vt-page");
    const t = start(arg);
    if (quick) t.finished.finally(() => document.documentElement.classList.remove("vt-page"));
    current = t;
    t.finished.finally(() => {
      if (current === t) current = null;
    });
    return t;
  }) as typeof document.startViewTransition;

  // Press during a transition: end it now.
  document.addEventListener(
    "pointerdown",
    () => {
      if (!current) return;
      skipped = current;
      current = null;
      skipped.skipTransition();
    },
    true,
  );

  // The click that follows still lands on <html>: find what is really under
  // the pointer once the snapshots are gone, and click that.
  document.addEventListener(
    "click",
    (e) => {
      const t = skipped;
      if (!t) return;
      skipped = null;
      if (e.target !== document.documentElement) return; // it reached a real element
      e.preventDefault();
      e.stopPropagation();
      const { clientX: x, clientY: y } = e;
      t.finished.finally(() =>
        requestAnimationFrame(() => {
          const el = document.elementFromPoint(x, y);
          el?.closest<HTMLElement>("a, button")?.click();
        }),
      );
    },
    true,
  );
}
