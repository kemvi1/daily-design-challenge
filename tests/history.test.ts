import test from "node:test";
import assert from "node:assert/strict";
import {
  workedDates,
  latestScore,
  duration,
  listedFile,
} from "../src/lib/history.ts";
import { rex } from "../src/lib/rex.ts";

test("progress and streak use only closed and archived sessions", () => {
  const dates = workedDates(
    ["assigned", "closed", "paused", "archived", "missed", "in_progress"].map(
      (status, i) => ({ status, local_date: "2026-12-0" + (i + 1) }),
    ),
  );
  assert.deepEqual(dates, ["2026-12-02", "2026-12-04"]);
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
