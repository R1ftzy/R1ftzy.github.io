// Where experience is shown.
//
// Home shows it under the hero, up to HOME_LIMIT entries. With more than that,
// Home shows the newest HOME_LIMIT with a link to the /experience page (all of
// them).
//
// EXPERIENCE_LIVE: on the live site (published 2026-12-12). Set it to
// `import.meta.env.DEV || import.meta.env.MODE === "docs"` to show it only in
// `npm run dev` / `npm run build:docs` again.

import { experience } from "../data/experience";

export const EXPERIENCE_LIVE = true;

export const HOME_LIMIT = 3;

/** More entries than Home shows: the full list gets its own page. */
export const hasExperiencePage = experience.length > HOME_LIMIT;
