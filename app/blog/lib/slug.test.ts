import test from "node:test";
import assert from "node:assert/strict";
import { createSlugger, slugifyHeading } from "./slug.ts";

test("slugify keeps Korean", () => {
  assert.equal(
    slugifyHeading("  안녕 세상! Hello, World "),
    "안녕-세상-hello-world"
  );
  assert.equal(slugifyHeading("!!!"), "section");
});

test("slugger dedupes", () => {
  const s = createSlugger();
  assert.deepEqual(
    [s("가나"), s("가나"), s("가나")],
    ["가나", "가나-1", "가나-2"]
  );
});
