// Loads the hand-written markdown pages in src/data/projects/<slug>/*.md.
//
// - index.md is the project's main page ("Overview"), shown at /projects/<slug>.
// - Every other .md file is a page in the left sidebar, at /projects/<slug>/<page>.
// - Pages are sorted by file name. An optional "NN-" prefix sets the order and is
//   removed from the URL and the label: "01-changelog.md" -> /changelog, "Changelog".

// The markdown pages are live (published 2026-12-12). Set this to
// `import.meta.env.DEV || import.meta.env.MODE === "docs"` to take them off the
// live site again: then only `npm run dev` / `npm run build:docs` include them,
// and every project page shows a WIP notice (ProjectPage.tsx).
export const DOCS_LIVE = true;

const files = (
  DOCS_LIVE
    ? import.meta.glob("./projects/*/*.md", { query: "?raw", import: "default", eager: true })
    : {}
) as Record<string, string>;

export type DocPage = {
  /** URL part; "" for index.md */
  slug: string;
  label: string;
  content: string;
};

function labelFor(name: string) {
  const words = name.replace(/[-_]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const docs: Record<string, DocPage[]> = {};

for (const [path, content] of Object.entries(files).sort(([a], [b]) =>
  a.localeCompare(b),
)) {
  const match = path.match(/^\.\/projects\/([^/]+)\/(.+)\.md$/);
  if (!match) continue;
  const [, project, file] = match;
  const name = file.replace(/^\d+-/, "");
  const isIndex = name === "index";

  const page: DocPage = {
    slug: isIndex ? "" : name.toLowerCase(),
    label: isIndex ? "Overview" : labelFor(name),
    content,
  };

  const list = (docs[project] ??= []);
  if (isIndex) list.unshift(page);
  else list.push(page);
}

export function getProjectDocs(projectSlug: string): DocPage[] {
  return docs[projectSlug] ?? [];
}
