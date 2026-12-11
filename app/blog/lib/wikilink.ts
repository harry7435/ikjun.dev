import { maskFencedCode } from "./fence.ts";

/** 펜스·인라인 코드 바깥의 위키링크(`[[`, `![[`)가 있으면 첫 줄 번호(1-base)를, 없으면 0을 반환한다. */
export function findWikilink(markdown: string): number {
  const lines = maskFencedCode(markdown);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].replace(/`[^`]*`/g, "");
    if (line.includes("[[")) return i + 1;
  }
  return 0;
}
