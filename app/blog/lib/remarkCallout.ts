import { CALLOUT_CLASSES, parseCalloutMarker } from "./callout.ts";
import { createSlugger } from "./slug.ts";

// mdast 타입 의존 없이 쓰는 최소 노드 형태
interface Node {
  type: string;
  value?: string;
  alt?: string;
  depth?: number;
  children?: Node[];
  data?: { hName?: string; hProperties?: Record<string, unknown> };
}

export function nodeText(node: Node): string {
  if (node.type === "text" || node.type === "inlineCode")
    return node.value ?? "";
  if (node.type === "image") return node.alt ?? "";
  return (node.children ?? []).map(nodeText).join("");
}

function walk(node: Node, fn: (n: Node) => void) {
  fn(node);
  node.children?.forEach((c) => walk(c, fn));
}

/** `> [!note] 제목` 블록쿼트를 callout div로 바꾼다. 일반 블록쿼트는 그대로. */
export function remarkCallout() {
  return (tree: Node) => {
    walk(tree, (node) => {
      if (node.type !== "blockquote" || !node.children?.length) return;
      const first = node.children[0];
      const text = first.type === "paragraph" ? first.children?.[0] : undefined;
      if (!first.children || text?.type !== "text") return;
      const marker = parseCalloutMarker(text.value ?? "");
      if (!marker) return;

      text.value = marker.rest;
      if (!marker.rest) first.children.shift();
      const emptyFirst = first.children.length === 0;

      const titleNode: Node = {
        type: "paragraph",
        data: {
          hName: "div",
          hProperties: {
            className: ["callout-title", "mb-1", "font-semibold"],
          },
        },
        children: [{ type: "text", value: marker.title }],
      };
      node.children = [
        titleNode,
        ...(emptyFirst ? node.children.slice(1) : node.children),
      ];
      node.data = {
        hName: "div",
        hProperties: {
          className: [
            "callout",
            "my-4",
            "rounded-lg",
            "border",
            "px-4",
            "py-3",
            "not-italic",
            ...CALLOUT_CLASSES[marker.type].split(" "),
          ],
        },
      };
    });
  };
}

/** h2/h3에 TOC와 같은 규칙(slugify + dedupe)으로 id를 부여한다. */
export function remarkHeadingIds() {
  return (tree: Node) => {
    const slug = createSlugger();
    walk(tree, (node) => {
      if (node.type !== "heading" || (node.depth !== 2 && node.depth !== 3))
        return;
      const id = slug(nodeText(node).trim());
      node.data = {
        ...node.data,
        hProperties: { ...node.data?.hProperties, id },
      };
    });
  };
}
