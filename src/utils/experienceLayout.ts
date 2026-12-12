// Where experience is shown.
//
// Home shows it under the hero, up to HOME_LIMIT entries. With more than that,
// Home shows the newest HOME_LIMIT with a link to the /experience page (all of
// them).
//
// EXPERIENCE_LIVE: like the markdown pages, only in `npm run dev` and
// `npm run build:docs` for now; `npm run build` / `npm run deploy` leave the
// whole section out. Make it `true` to publish it.

import { experience } from "../data/experience";

export const EXPERIENCE_LIVE = import.meta.env.DEV || import.meta.env.MODE === "docs";

export const HOME_LIMIT = 3;

/** More entries than Home shows: the full list gets its own page. */
export const hasExperiencePage = experience.length > HOME_LIMIT;
