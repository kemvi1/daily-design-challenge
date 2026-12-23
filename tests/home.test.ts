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
test("finished days (today too) are green, past missed days red", () => {
  for (const status of ["closed", "archived", "missed"]) {
    const done = status === "missed" ? "missed" : "done";
    assert.equal(dayStatus("01", "02", status), done);
    assert.equal(dayStatus("02", "02", status), status === "missed" ? null : "done");
    assert.equal(dayStatus("03", "02", status), null);
  }
  for (const status of ["assigned", "in_progress", "paused"]) {
    assert.equal(dayStatus("01", "02", status), null);
    assert.equal(dayStatus("02", "02", status), null);
  }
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
