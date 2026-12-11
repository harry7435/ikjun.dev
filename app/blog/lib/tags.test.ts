import test from "node:test";
import assert from "node:assert/strict";
import {
  countCategories,
  countTags,
  filterPosts,
  findInvalidTag,
  formatTag,
  parseFilter,
} from "./tags.ts";

const posts = [
  { category: "개발", tags: ["AI", "블로그"] },
  { category: "노트", tags: ["읽은글", "AI"] },
  { category: "노트", tags: ["읽은글", "주니어", "주니어"] },
  { category: "회고", tags: [] },
] as const;
const list = posts.map((p) => ({ category: p.category, tags: [...p.tags] }));

test("countTags: 많은 순, 같으면 이름순, 글 내 중복은 한 번", () => {
  assert.deepEqual(countTags(list), [
    { tag: "AI", count: 2 },
    { tag: "읽은글", count: 2 },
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

test("findInvalidTag: Obsidian이 인정하지 않는 태그를 찾는다", () => {
  assert.equal(
    findInvalidTag(["읽은글", "사이드-프로젝트", "AI", "react_19"]),
    null
  );
  assert.equal(findInvalidTag(["AI", "읽은 글"]), "읽은 글");
  assert.equal(findInvalidTag(["#AI"]), "#AI");
  assert.equal(findInvalidTag(["2025"]), "2025");
  assert.equal(findInvalidTag([]), null);
});

test("formatTag: 밑줄을 공백으로 보여주고 하이픈은 그대로 둔다", () => {
  assert.equal(formatTag("읽은_글"), "읽은 글");
  assert.equal(formatTag("사이드_프로젝트"), "사이드 프로젝트");
  assert.equal(formatTag("react-query"), "react-query");
  assert.equal(formatTag("AI"), "AI");
});
