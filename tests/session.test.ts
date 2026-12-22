import test from "node:test";
import assert from "node:assert/strict";
import {
  elapsed,
  localDate,
  stageAt,
  type Attempt,
} from "../src/lib/session.ts";

const time = (s: number) => new Date(s * 1000).toISOString();
const running = {
  started_at: time(0),
  status: "in_progress",
  active_seconds: 15,
  pauses: [{ start: time(20), end: time(80), reason: "Call" }],
} satisfies Partial<Attempt>;

test("reload counts time away except recorded interruptions", () => {
  assert.equal(elapsed(running, 120000), 60);
  assert.equal(elapsed(running, 9000000), 7200);
  assert.equal(elapsed({ ...running, status: "closed" }, 9000000), 15);
  assert.equal(
    elapsed(
      {
        ...running,
        status: "paused",
        pauses: [
          ...running.pauses,
          { start: time(120), end: null, reason: "Door" },
        ],
      },
      9000000,
    ),
    60,
  );
});

test("stage boundaries and local midnight", () => {
  assert.deepEqual(
    [0, 2099, 2100, 3000, 6000, 6900, 7200].map((s) => stageAt(s)[0]),
    ["Frame", "Frame", "Compare", "Build", "Evaluate", "Close", "Close"],
  );
  assert.equal(localDate(new Date(2026, 11, 22, 23, 59)), "2026-12-22");
});
