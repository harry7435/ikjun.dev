import test from "node:test";
import assert from "node:assert/strict";
import { parseCalloutMarker } from "./callout.ts";

test("parses marker with title and body", () => {
  assert.deepEqual(parseCalloutMarker("[!warning] 조심\n본문"), {
    type: "warning",
    title: "조심",
    rest: "본문",
  });
});
test("aliases and unknown types", () => {
  assert.equal(parseCalloutMarker("[!caution]")?.type, "warning");
  assert.equal(parseCalloutMarker("[!important]")?.type, "danger");
  assert.equal(parseCalloutMarker("[!whatever]")?.type, "note");
  assert.equal(parseCalloutMarker("[!tip]")?.title, "팁");
  assert.equal(parseCalloutMarker("그냥 인용"), null);
});
