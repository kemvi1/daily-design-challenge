import { test } from "node:test";
import assert from "node:assert/strict";
import { monthGrid, dayStatus } from "../src/lib/calendar.ts";
import { extractNotes } from "../src/lib/coach/notes.ts";

test("Monday first, leap year and year rollover", () => {
  assert.deepEqual(monthGrid(2024, 1).slice(0, 4), [null, null, null, 1]);
  assert.equal(monthGrid(2024, 1).at(-1), 29);
  assert.equal(monthGrid(2023, 0).indexOf(1), 6);
  assert.equal(monthGrid(2023, 12)[0], 1);
});
test("green for completed days (today too), red for every other past day since the start", () => {
  const done = new Set(["2026-12-03", "2026-12-05"]);
  const first = "2026-12-02";
  const at = (d: string) => dayStatus(d, "2026-12-05", done, first);
  assert.equal(at("2026-12-01"), null); // before the first session
  assert.equal(at("2026-12-02"), "missed"); // started, not completed
  assert.equal(at("2026-12-03"), "done");
  assert.equal(at("2026-12-04"), "missed"); // never opened
  assert.equal(at("2026-12-05"), "done"); // today, completed
  assert.equal(at("2026-12-06"), null); // future
  assert.equal(dayStatus("2026-12-05", "2026-12-05", new Set(), first), null);
});
test("Rex headings, multiline and section boundaries", () => {
  assert.deepEqual(
    extractNotes("3. **Keep**: A\nB\n**4. Biggest risk:** C\n5. Trade-off: D"),
    ["Keep: A\nB", "Biggest risk: C"],
  );
  assert.deepEqual(extractNotes("Keep\n\nBiggest risk\nA\nClose: Bye"), [
    "Biggest risk: A",
  ]);
  assert.deepEqual(extractNotes("Keep going!"), []);
});
