import test from "node:test";
import assert from "node:assert/strict";
import { extractToc } from "./toc.ts";

test("extracts h2/h3, ignores code fences and h1/h4", () => {
  const md = [
    "# 제목",
    "## 첫 번째 **굵게**",
    "```bash",
    "## not a heading",
    "```",
    "### `code` and [link](http://x)",
    "#### skip",
    "## 첫 번째 굵게",
  ].join("\n");
  assert.deepEqual(extractToc(md), [
    { depth: 2, text: "첫 번째 굵게", id: "첫-번째-굵게" },
    { depth: 3, text: "code and link", id: "code-and-link" },
    { depth: 2, text: "첫 번째 굵게", id: "첫-번째-굵게-1" },
  ]);
});
