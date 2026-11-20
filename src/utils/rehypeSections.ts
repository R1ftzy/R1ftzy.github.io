// rehype plugin: wraps each heading and everything up to the next heading of the
// same or a higher level in a <section class="md-sec md-sec-N">.
//
//   # A          <section md-sec-1> h1 A
//   ## B    ->     <section md-sec-2> h2 B, text
//   text           </section>
//   ## C           <section md-sec-2> h2 C ... </section>
//                </section>
//
// A sticky heading stays stuck only inside its own section, so the next heading
// of the same level pushes it out, and a ### never outlives its ## section.

type Node = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
};

const HEADING = /^h([1-6])$/;

export default function rehypeSections() {
  return (tree: Node) => {
    const out: Node[] = [];
    const stack: { level: number; children: Node[] }[] = [{ level: 0, children: out }];

    for (const node of tree.children ?? []) {
      const m = node.type === "element" && node.tagName?.match(HEADING);
      if (!m) {
        stack[stack.length - 1].children.push(node);
        continue;
      }
      const level = Number(m[1]);
      while (stack[stack.length - 1].level >= level) stack.pop();

      const section: Node = {
        type: "element",
        tagName: "section",
        properties: { className: ["md-sec", `md-sec-${level}`] },
        children: [node],
      };
      stack[stack.length - 1].children.push(section);
      stack.push({ level, children: section.children! });
    }

    tree.children = out;
  };
}
