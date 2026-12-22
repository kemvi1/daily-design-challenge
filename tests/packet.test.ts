import { test } from "node:test";
import assert from "node:assert/strict";
import { buildPacket, renderValue } from "../src/lib/coach/packet.ts";

const attempt = {
  local_date: "2026-12-29",
  session_number: 7,
  status: "closed",
  brief: {
    title: "Join the line or not?", theme: "Everyday friction", day_theme: "Everyday friction",
    level: "Identifying the problem", user_moment: "A student has 10 minutes.",
    deliverable: "Smallest thing.", constraints: ["No staff speed-up.", "7 min walking time."],
    success: "Decide in 15s.", test_task: "Show me what you would do.",
  },
  worksheet: { frame: { problemStatement: "Students can't judge wait", empty: "" }, compare: { directions: ["sign", "", "queue marker"] } },
  artifacts: [{ label: "Sign mockup", url: "https://example.com/sign" }, { label: "photo.jpg", path: "u/a/photo.jpg" }],
  active_seconds: 6000,
  pauses: [{ reason: "call" }],
  self_score: null,
};

test("packet includes brief, notes, work and artifacts; skips blanks", () => {
  const p = buildPacket({ attempt, reviewerNotes: "Check throughput.", streak: 7 });
  assert.match(p, /^DDC PACKET · Session 7 · 2026-12-29/);
  assert.match(p, /Time worked: 100 min of 120 · Pauses: 1/);
  assert.match(p, /Streak: 7 days/);
  assert.match(p, /BRIEF: Join the line or not\?/);
  assert.match(p, /- No staff speed-up\./);
  assert.match(p, /Check throughput\./);
  assert.match(p, /Problem Statement: Students can't judge wait/);
  assert.doesNotMatch(p, /Empty:/);
  assert.match(p, /- Sign mockup: https:\/\/example.com\/sign/);
  assert.match(p, /- photo\.jpg: uploaded file, attach it/);
});

test("pattern section only on every 7th session", () => {
  const history = [{ session_number: 1, title: "X", subtotals: { A: 5 }, total: 30 }];
  assert.match(buildPacket({ attempt, reviewerNotes: null, history }), /PATTERN CHECK/);
  assert.doesNotMatch(
    buildPacket({ attempt: { ...attempt, session_number: 6 }, reviewerNotes: null, history }),
    /PATTERN CHECK/,
  );
});

test("renderValue handles empty structures", () => {
  assert.deepEqual(renderValue({ a: "", b: [], c: { d: null } }), []);
});
