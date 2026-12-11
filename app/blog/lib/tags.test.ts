import test from "node:test";
import assert from "node:assert/strict";
import {
  countCategories,
  countTags,
  filterPosts,
  parseFilter,
} from "./tags.ts";

const posts = [
  { category: "개발", tags: ["AI", "블로그"] },
  { category: "노트", tags: ["읽은 글", "AI"] },
  { category: "노트", tags: ["읽은 글", "주니어", "주니어"] },
  { category: "회고", tags: [] },
] as const;
const list = posts.map((p) => ({ category: p.category, tags: [...p.tags] }));

test("countTags: 많은 순, 같으면 이름순, 글 내 중복은 한 번", () => {
  assert.deepEqual(countTags(list), [
    { tag: "AI", count: 2 },
    { tag: "읽은 글", count: 2 },
    { tag: "블로그", count: 1 },
    { tag: "주니어", count: 1 },
  ]);
});

test("countTags: 태그 없으면 빈 배열", () => {
  assert.deepEqual(countTags([]), []);
});

test("countCategories", () => {
  assert.deepEqual(countCategories(list), {
    all: 4,
    개발: 1,
    노트: 2,
    회고: 1,
  });
});

test("parseFilter: 잘못된 category는 all, 빈 tag는 null", () => {
  assert.deepEqual(parseFilter("posts", ""), { category: "all", tag: null });
  assert.deepEqual(parseFilter("회고", "AI"), { category: "회고", tag: "AI" });
  assert.deepEqual(parseFilter(null, undefined), {
    category: "all",
    tag: null,
  });
});

test("filterPosts: 카테고리와 태그 조합", () => {
  assert.equal(filterPosts(list, { category: "all", tag: null }).length, 4);
  assert.equal(filterPosts(list, { category: "노트", tag: null }).length, 2);
  assert.equal(filterPosts(list, { category: "all", tag: "AI" }).length, 2);
  assert.equal(filterPosts(list, { category: "노트", tag: "AI" }).length, 1);
});
