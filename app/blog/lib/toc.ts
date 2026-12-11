import { maskFencedCode } from "./fence.ts";
import { createSlugger } from "./slug.ts";

export interface TocItem {
  depth: 2 | 3;
  text: string;
  id: string;
}

/** 헤딩 텍스트에서 인라인 마크다운 문법을 제거한다. */
export function stripInlineMarkdown(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/(\*\*|__)(.+?)\1/g, "$2")
    .replace(/~~(.+?)~~/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/(^|\s)_([^_]+)_(?=\s|$)/g, "$1$2")
    .trim();
}

/** ATX 헤딩(## / ###)만 추출한다. 펜스 코드 안은 무시한다. */
export function extractToc(markdown: string): TocItem[] {
  const slug = createSlugger();
  const items: TocItem[] = [];
  for (const line of maskFencedCode(markdown)) {
    const m = /^ {0,3}(#{2,3})[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*$/.exec(line);
    if (!m) continue;
    const text = stripInlineMarkdown(m[2]);
    items.push({ depth: m[1].length as 2 | 3, text, id: slug(text) });
  }
  return items;
}
