// Minimal builder for Lexical rich-text JSON, used by the seed script to turn
// plain paragraphs and headings into CMS rich text.

type Block = string | { h: 2 | 3; text: string } | { ul: string[] };

const text = (t: string) => ({ type: "text", text: t, format: 0, detail: 0, mode: "normal", style: "", version: 1 });
const base = { format: "", indent: 0, version: 1, direction: "ltr" as const };

function node(block: Block) {
  if (typeof block === "string") return { ...base, type: "paragraph", textFormat: 0, children: [text(block)] };
  if ("h" in block) return { ...base, type: "heading", tag: `h${block.h}`, children: [text(block.text)] };
  return {
    ...base,
    type: "list",
    listType: "bullet",
    tag: "ul",
    start: 1,
    children: block.ul.map((item, i) => ({ ...base, type: "listitem", value: i + 1, children: [text(item)] })),
  };
}

export function richText(...blocks: Block[]) {
  return { root: { ...base, type: "root", children: blocks.map(node) } };
}
