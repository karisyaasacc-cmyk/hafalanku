import test from "node:test";
import assert from "node:assert/strict";
import { juzIds, surahIds, percent } from "../src/lib/progress.mjs";
test("30 juz mencakup 6236 ayat unik", () => {
  const all = Array.from({ length: 30 }, (_, i) => juzIds(i + 1)).flat();
  assert.equal(all.length, 6236); assert.equal(new Set(all).size, 6236);
});
test("hanya HAFAL dan LANCAR dihitung", () => {
  assert.equal(percent(surahIds(1), { "1:1": { st: "HAFAL" }, "1:2": { st: "LANCAR" }, "1:3": { st: "SEDANG_MENGHAFAL" } }), 28);
});
