import test from "node:test";
import assert from "node:assert/strict";
import { isCaptionAlt, resolveImageSrc } from "./image.ts";

test("resolveImageSrc", () => {
  assert.equal(resolveImageSrc("assets/a%20b.png"), "/blog/assets/a%20b.png");
  assert.equal(resolveImageSrc("./assets/a.png"), "/blog/assets/a.png");
  assert.equal(resolveImageSrc("https://x.com/a.png"), "https://x.com/a.png");
});
test("isCaptionAlt", () => {
  assert.equal(isCaptionAlt("구조도"), true);
  assert.equal(isCaptionAlt("Pasted image 2026"), false);
  assert.equal(isCaptionAlt("a.PNG"), false);
  assert.equal(isCaptionAlt(""), false);
});
