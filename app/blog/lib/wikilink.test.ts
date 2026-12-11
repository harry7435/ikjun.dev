import test from "node:test";
import assert from "node:assert/strict";
import { findWikilink } from "./wikilink.ts";

test("detects wikilinks outside code", () => {
  assert.equal(findWikilink("a\n![[img.png]]"), 2);
  assert.equal(findWikilink("see [[Note]]"), 1);
});
test("ignores fenced and inline code", () => {
  assert.equal(findWikilink("```ts\nconst a = b[[0]];\n```\n`x[[1]]`"), 0);
});
