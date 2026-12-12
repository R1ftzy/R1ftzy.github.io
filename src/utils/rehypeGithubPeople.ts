// rehype plugin: GitHub profile pictures for people in markdown lists
// (thanks / credits pages).
//
// A list item that links to a GitHub profile (https://github.com/<user>) gets
// that person's avatar, loaded from GitHub. If every item in the list is a
// person, the list becomes a grid of cards (ProjectPage.css: .md-people);
// otherwise each person gets a small avatar inline.
//
//   - [Ada](https://github.com/ada): the shader work        -> card with Ada's picture
//   - [@linus](https://github.com/torvalds)                  -> card
//
// Links to a repository (github.com/<user>/<repo>) are left as normal links.
// A person whose line says "co-creator" gets a larger tile (picture beside the
// text): co-creators are lifted into their own row of those tiles, before the
// rest of the list (ProjectPage.css: .md-people-lg). You still write one list:
//   - [paltze](https://github.com/paltze): co-creator
//   - [someone](https://github.com/someone): helped with the audio

type Node = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
};

// github.com/<user>, nothing after it (a repo link has /<repo>)
const PROFILE = /^https?:\/\/(?:www\.)?github\.com\/([A-Za-z0-9](?:[A-Za-z0-9-]{0,38}))\/?$/;
// github.com pages that look like a user but are not
const NOT_USERS = new Set([
  "about", "features", "topics", "trending", "collections", "explore", "sponsors",
  "settings", "marketplace", "pricing", "orgs", "login", "signup", "notifications",
  "issues", "pulls", "search", "security", "enterprise", "team", "customer-stories",
]);

// In a card the name and the text below it are on separate lines, so a separator
// written after the name ("[Ada](…): the shader work") is dropped.
const SEPARATOR = /^\s*[:\-–—]\s*/;
function dropSeparatorAfterLink(nodes: Node[]) {
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    if (n.type === "element" && n.tagName === "a") {
      const next = nodes[i + 1];
      if (next?.type === "text" && next.value) next.value = next.value.replace(SEPARATOR, "");
      return true;
    }
    if (n.children && dropSeparatorAfterLink(n.children)) return true;
  }
  return false;
}

/** The GitHub user an item links to, if any (its own text, not a nested list). */
function profileIn(li: Node): string | null {
  const walk = (n: Node): string | null => {
    if (n.type !== "element") return null;
    if (n.tagName === "ul" || n.tagName === "ol") return null;
    if (n.tagName === "a") {
      const m = String(n.properties?.href ?? "").match(PROFILE);
      if (m && !NOT_USERS.has(m[1].toLowerCase())) return m[1];
    }
    for (const c of n.children ?? []) {
      const u = walk(c);
      if (u) return u;
    }
    return null;
  };
  for (const c of li.children ?? []) {
    const u = walk(c);
    if (u) return u;
  }
  return null;
}

const addClass = (n: Node, cls: string) => {
  const p = (n.properties ??= {});
  const list = Array.isArray(p.className) ? (p.className as string[]) : [];
  p.className = [...list, cls];
};

const COCREATOR = /co-?creator/i;
// the item's own text (not a nested list)
const textOf = (n: Node): string =>
  n.type === "text"
    ? n.value ?? ""
    : n.tagName === "ul" || n.tagName === "ol"
      ? ""
      : (n.children ?? []).map(textOf).join("");

export default function rehypeGithubPeople() {
  return (tree: Node) => {
    const visit = (n: Node) => {
      // a list of people with co-creators in it: the co-creators go into their
      // own list of large tiles, right before the rest
      if (n.children?.length) {
        const out: Node[] = [];
        for (const c of n.children) {
          const items = c.type === "element" && c.tagName === "ul" ? (c.children ?? []).filter((x) => x.type === "element" && x.tagName === "li") : [];
          const lead = items.length && items.every(profileIn) ? items.filter((li) => COCREATOR.test(textOf(li))) : [];
          if (!lead.length) {
            out.push(c);
            continue;
          }
          out.push({ type: "element", tagName: "ul", properties: { className: ["md-people-lg"] }, children: lead });
          const rest = (c.children ?? []).filter((x) => !lead.includes(x));
          if (rest.some((x) => x.type === "element")) out.push({ ...c, children: rest });
        }
        n.children = out;
      }
      if (n.type === "element" && n.tagName === "ul") {
        const items = (n.children ?? []).filter((c) => c.type === "element" && c.tagName === "li");
        const people = items.map(profileIn);
        if (people.some(Boolean)) {
          const grid = people.every(Boolean);
          if (grid) addClass(n, "md-people");
          items.forEach((li, i) => {
            const user = people[i];
            if (!user) return;
            addClass(li, "md-person");
            if (grid) dropSeparatorAfterLink(li.children ?? []);
            li.children = [
              {
                type: "element",
                tagName: "img",
                properties: {
                  src: `https://github.com/${user}.png?size=160`,
                  alt: "",
                  className: ["md-person-pfp"],
                  loading: "lazy",
                  decoding: "async",
                  width: 80,
                  height: 80,
                },
                children: [],
              },
              // the item's own text, in one box beside / under the picture
              {
                type: "element",
                tagName: "span",
                properties: { className: ["md-person-text"] },
                children: li.children ?? [],
              },
            ];
          });
        }
      }
      n.children?.forEach(visit);
    };
    visit(tree);
  };
}
