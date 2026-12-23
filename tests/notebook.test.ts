import { test } from "node:test";
import assert from "node:assert/strict";
import { notebookDays } from "../src/lib/notebook/days.ts";
import { cluster, layout } from "../src/lib/notebook/similarity.ts";

function note(body: string, i: number) {
  return {
    body,
    id: String(i),
    source: "me",
    attempt_id: null,
    created_at: `2026-12-0${i + 1}T02:30:00Z`,
  };
}
test("make-up owns the title, both sessions contribute notes, free notes use local day", () => {
  const day = "2026-12-01",
    today = "2026-12-04";
  const original = {
    id: "a",
    title: "Original",
    local_date: day,
    complete: false,
    status: "archived",
  };
  const makeup = {
    id: "b",
    title: "Retry",
    local_date: today,
    makeup_for: day,
    complete: true,
    status: "closed",
  };
  const result = notebookDays(
    [makeup, original],
    [
      { ...note("A", 0), attempt_id: "a" },
      { ...note("B", 1), source: "rex", attempt_id: "b" },
      note("C", 2),
    ],
    today,
    () => "2026-12-02",
  );
  assert.equal(result.projects.get(day)?.id, "b");
  assert.deepEqual(
    result.entries.get(day)?.map((n) => n.body),
    ["A", "B"],
  );
  assert.equal(result.initial, "2026-12-02");
  assert.equal(notebookDays([], [], today, () => day).initial, today);
});
test("personal notes cluster by stem and exclude Rex, newest first", () => {
  const notes = [
    "Testing assumptions",
    "Test the assumption",
    "Assumptions",
    "Colour contrast",
  ].map(note);
  const result = cluster([...notes, { ...note("Test", 4), source: "rex" }]);
  assert.deepEqual(
    result.groups.map((g) => g.notes.map((n) => n.id)),
    [["2", "1", "0"], ["3"]],
  );
  assert.deepEqual(result.links, []);
  assert.deepEqual(cluster(notes.reverse()), result);
});
test("weaker similarities link distinct groups", () => {
  const notes = [
    "Labels explain checkout payment choices",
    "Labels describe search results clearly",
  ].map(note);
  assert.deepEqual(cluster(notes).links, [[0, 1]]);
});
test("bubble area follows count without overlap in both orientations", () => {
  for (const mobile of [true, false]) {
    const counts = [6, 4, 3, 2, 1, 1, 1, 1];
    const { circles } = layout(counts, mobile);
    circles.forEach((c, i) => {
      assert.equal(Math.round((c.r / circles.at(-1)!.r) ** 2), counts[i]);
      for (const b of circles.slice(0, i))
        assert(Math.hypot(c.x - b.x, c.y - b.y) > c.r + b.r);
    });
  }
});
test("every personal note gets a bubble, even a single short one", () => {
  const only = cluster([note("hi", 0)]);
  assert.equal(only.groups.length, 1);
  assert.equal(only.groups[0].label, "Hi");
  const notes = ["hi", "ok", "UX copy matters", "Better UX copy"].map(note);
  const result = cluster(notes);
  assert.equal(result.groups.flatMap((g) => g.notes).length, notes.length);
  assert(
    result.groups.some((g) => g.notes.length === 2 && /ux|copy/i.test(g.label)),
  );
});
