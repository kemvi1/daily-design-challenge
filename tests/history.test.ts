import test from "node:test";
import assert from "node:assert/strict";
import {
  workedDates,
  firstDay,
  latestScore,
  duration,
  listedFile,
} from "../src/lib/history.ts";
import { rex } from "../src/lib/rex.ts";

test("only closed sessions with a design attached count; make-ups count for their day", () => {
  const link = [{ label: "x", url: "https://x.y" }];
  const dates = workedDates([
    { status: "closed", local_date: "2026-12-01", artifacts: link },
    { status: "closed", local_date: "2026-12-02", artifacts: [] },
    { status: "archived", local_date: "2026-12-03", artifacts: link },
    { status: "in_progress", local_date: "2026-12-04", artifacts: link },
    { status: "missed", local_date: "2026-12-05" },
    { status: "closed", local_date: "2026-12-07", makeup_for: "2026-12-05", artifacts: link },
    { status: "closed", local_date: "2026-12-07", makeup_for: "2026-12-01", artifacts: link },
  ]);
  assert.deepEqual(dates, ["2026-12-01", "2026-12-05"]);
  assert.equal(
    firstDay([
      { status: "closed", local_date: "2026-12-07", makeup_for: "2026-11-01" },
      { status: "missed", local_date: "2026-12-02" },
    ]),
    "2026-12-02",
  );
  assert.equal(duration(7200), "120:00");
});
test("the newest partial critique supersedes a previous total", () => {
  const first = { created_at: "2026-12-01T00:00Z", total: 0 };
  assert.equal(latestScore([]), "—");
  assert.equal(latestScore([first]), "0/50");
  assert.equal(
    latestScore([{ created_at: "2026-12-02T00:00Z", total: null }, first]),
    "Partial",
  );
});
test("Rex celebrates streak milestones", () => {
  for (const n of [3, 7, 14, 30]) assert.match(rex.streak(n), /Milestone/);
  assert.doesNotMatch(rex.streak(8), /Milestone/);
});
test("downloads require a listed file under this owner and attempt", () => {
  const paths = [
    "u/a/demo.png",
    "u/b/demo.png",
    "v/a/demo.png",
    "u/a/../other",
    "u/a/%2e%2e",
    "u/a2/demo.png",
  ];
  const row = {
    id: "a",
    user_id: "u",
    artifacts: paths.map((path) => ({ path })),
  };
  assert.ok(listedFile(paths[0], row));
  for (const p of [...paths.slice(1), "u/a/unlisted.png"])
    assert.equal(listedFile(p, row), false);
});
