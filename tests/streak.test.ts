import { test } from "node:test";
import assert from "node:assert/strict";
import { computeStreak } from "../src/lib/streak.ts";

test("counts back from today", () => {
  assert.equal(computeStreak(["2026-12-20", "2026-12-21", "2026-12-22"], "2026-12-22"), 3);
});
test("today not done yet still keeps yesterday's streak", () => {
  assert.equal(computeStreak(["2026-12-20", "2026-12-21"], "2026-12-22"), 2);
});
test("a gap resets it", () => {
  assert.equal(computeStreak(["2026-12-18", "2026-12-20", "2026-12-21"], "2026-12-21"), 2);
  assert.equal(computeStreak(["2026-12-19"], "2026-12-22"), 0);
});
test("crosses month boundaries", () => {
  assert.equal(computeStreak(["2026-11-30", "2026-12-01"], "2026-12-01"), 2);
});
