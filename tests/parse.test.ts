import { test } from "node:test";
import assert from "node:assert/strict";
import { parseScorecard } from "../src/lib/coach/parse.ts";

const REPLY = `**Verdict.** Nice work, you're cooking! 🔥

**Scorecard**
\`\`\`
SCORECARD
A Problem definition: 2,1,2,1,1 = 7 | clear user, thin evidence
B Creativity: 2,2,1,1,2 = 8 | three real directions
C Usability and accessibility: 1,2,0,1,1 = 5 | no access need
D Feasibility: 2,1,1,1,1 = 6 | who updates the sign?
E Visual design and execution: 2,1,2,0,1 = 6 | no freshness cue
TOTAL: 32/50
\`\`\`
Done for today.`;

test("parses a full scorecard", () => {
  const s = parseScorecard(REPLY)!;
  assert.equal(s.categories.length, 5);
  assert.equal(s.total, 32);
  assert.equal(s.outOf, 50);
  assert.equal(s.partial, false);
  assert.deepEqual(s.warnings, []);
  assert.deepEqual(s.categories[2].checks, [1, 2, 0, 1, 1]);
  assert.equal(s.categories[3].reason, "who updates the sign?");
});

test("handles unverified checks as a partial score", () => {
  const s = parseScorecard(REPLY.replace("1,2,0,1,1 = 5", "1,2,u,1,1 = 5").replace("TOTAL: 32/50", "TOTAL: partial 32/48 inspectable"))!;
  assert.equal(s.partial, true);
  assert.equal(s.outOf, 48);
  assert.equal(s.total, 32);
});

test("flags arithmetic that doesn't add up", () => {
  const s = parseScorecard(REPLY.replace("= 7 |", "= 9 |"))!;
  assert.equal(s.total, 32); // computed from the checks, not the stated subtotal
  assert.ok(s.warnings.some((w) => w.startsWith("A:")));
});

test("returns null without a scorecard", () => {
  assert.equal(parseScorecard("Great job! Done for today."), null);
});
