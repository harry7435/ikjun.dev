import test from "node:test";
import assert from "node:assert/strict";
import { CATEGORY_KEYS, isPostCategory, parseCategory } from "./category.ts";

test("카테고리 순서는 개발, 회고, 노트", () => {
  assert.deepEqual([...CATEGORY_KEYS], ["개발", "회고", "노트"]);
});

test("parseCategory: 허용값은 통과", () => {
  for (const k of CATEGORY_KEYS) assert.equal(parseCategory(k, "a.md"), k);
});

test("parseCategory: 없음/옛 값/알 수 없는 값은 파일명과 허용값을 담아 throw", () => {
  for (const v of [undefined, "posts", "notes", "기타", 1]) {
    assert.throws(
      () => parseCategory(v, "a.md"),
      (e: Error) =>
        e.message.includes("a.md") && e.message.includes("개발 | 회고 | 노트")
    );
  }
});

test("isPostCategory", () => {
  assert.equal(isPostCategory("회고"), true);
  assert.equal(isPostCategory("posts"), false);
  assert.equal(isPostCategory(null), false);
});
