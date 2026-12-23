import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { inline } from "../src/components/inline.ts";
import { blockLines } from "../src/lib/brief.ts";
import { buildPacket } from "../src/lib/coach/packet.ts";
import {
  featuredMethod,
  missingForFinish,
  practiceMode,
  questions,
  resultQuestion,
  snapshotSuccess,
  usesV2,
} from "../src/lib/worksheet.ts";

// Keep the retired sample in one place, independent of the private pool.
const task = readFileSync(new URL("../docs/tasks/part-8-brief-and-worksheet-v2.md", import.meta.url), "utf8");
const brief = JSON.parse(task.split("```json")[1].split("```")[0]);
const artifacts = [{ label: "Start page", url: "https://example.com" }];

test("inline emphasis escapes HTML, including inside formatted spans", () => {
  assert.equal(
    renderToStaticMarkup(inline("**Health & safety** · *<script>* <img> *")),
    "<strong>Health &amp; safety</strong> · <em>&lt;script&gt;</em> &lt;img&gt; *",
  );
  assert.deepEqual(blockLines(brief.today[0]).slice(-1), ["4 · Payment | 540 | 3 min"]);
  assert.deepEqual(blockLines(brief.today[1]), ["> Your session has expired. Please start again."]);
});

test("both brief format and saved keys determine the worksheet", () => {
  assert.ok(usesV2(brief, {}));
  assert.ok(usesV2(brief, { mode: "standard", evidence_type: "Self-review" }));
  assert.equal(practiceMode({}), "standard");
  assert.equal(usesV2({ ...brief, format: undefined }, {}), false);
  for (const legacy of [
    { "Problem statement": "" }, { "Direction 1": "1" }, { hints: "No" },
    { evidence_type: "Participant" }, { evidence_type: "Self-review" },
    { "One lesson or open question": "1", mode: "standard" },
  ]) assert.equal(usesV2(brief, legacy), false);
});

test("worksheet maps the prompts, evidence paths and method rotation", () => {
  assert.deepEqual(Object.keys(questions), [
    "breakdown", "assumption", "success", "ideas", "choice", "build", "test_task", "takeaway",
  ]);
  assert.deepEqual([0, 1, 2, 3, 4].map(featuredMethod), [
    "Crazy 8s", "Analogous inspiration", "Worst possible idea", "Storyboarding", "Crazy 8s",
  ]);
  assert.equal(resultQuestion({}), undefined);
  assert.match(resultQuestion({ evidence_type: "Participant test" }), /person do/);
  assert.match(resultQuestion({ evidence_type: "Self-review" }), /check yourself/);
  assert.match(resultQuestion({ evidence_type: "Still untested" }), /test next/);
});

test("Test tab or minute 100 freezes the first definition, even a blank one", () => {
  const w = { success: "Original" };
  assert.equal(snapshotSuccess(w, 5999, "Build"), w);
  for (const first of [snapshotSuccess(w, 11, "Test"), snapshotSuccess(w, 6000), snapshotSuccess(w, 7200)]) {
    assert.equal(first.success_before_test, "Original");
    const edited = { ...first, success: "Revised" };
    assert.equal(snapshotSuccess(edited, 6100, "Test"), edited);
  }
  const blank = snapshotSuccess({}, 0, "Test");
  assert.equal(snapshotSuccess({ ...blank, success: "Later" }, 6000).success_before_test, "");
});

test("early finish requires only an artifact, result and takeaway for v2", () => {
  const worksheet = { result: "1", takeaway: "2" };
  assert.deepEqual(missingForFinish({ brief, worksheet, artifacts }), []);
  assert.equal(missingForFinish({ brief, worksheet, artifacts: [] }).length, 1);
  assert.equal(missingForFinish({ brief, worksheet: { result: " \n", takeaway: " " }, artifacts }).length, 2);
  assert.deepEqual(missingForFinish({ brief, worksheet: { "Problem statement": "" }, artifacts: [] }), []);
});

function packet(worksheet: Record<string, string>) {
  return buildPacket({
    attempt: {
      local_date: "2026-12-23", status: "closed", session_number: 1, brief, worksheet, artifacts,
      active_seconds: 6000, pauses: [], self_score: 32,
    },
    reviewerNotes: null,
  });
}

test("v2 packet renders all blocks, research and answers in worksheet order", () => {
  const work = {
    notes: "Source", takeaway: "Takeaway", mode: "research", evidence_type: "Still untested",
    success_before_test: "", success: "Revised measure", assumption: "Assumption", breakdown: "Breakdown",
    direction_kind: "hmw", hmw: "Direction", ideas: "Ideas", method: "Crazy 8s", method_notes: "Sketches",
    choice: "Choice", build_note: "Note", test_task: "Task", result: "Plan",
  };
  const p = packet(work);
  const expected = [
    "Mode: Research practice", brief.practice_label, "Your role and goal", "How it works today",
    "3 · Health | 910 | 14 min", "> Your session has expired.", "What the team assumes",
    "What you can change", "- Start page", brief.assignment, brief.research.question, brief.research.evidence,
    "Where does the task break down?\n  Breakdown", questions.assumption, questions.success,
    "Original (before testing): (blank)", "Revised: Revised measure", "How might we…?\n  Direction",
    questions.ideas, "Crazy 8s", "Sketches", questions.choice, questions.build, artifacts[0].url,
    "Description\n  Note", questions.test_task, "Evidence type: Still untested", resultQuestion(work),
    "  Plan", questions.takeaway, "Notes and sources", "Self-score: 32/50",
  ];
  let offset = 0;
  for (const line of expected) {
    const index = p.indexOf(line, offset);
    assert.ok(index >= offset, line);
    offset = index + line.length;
  }
  assert.equal(p.split(artifacts[0].url).length, 2);
});

test("research is opt-in and legacy worksheet fields survive a new brief", () => {
  for (const mode of ["standard", "interview"]) {
    const p = packet({ mode, success_before_test: "Same", success: "Same" });
    assert.doesNotMatch(p, /Research question|Expected evidence|Original|Revised/);
    assert.ok(!p.includes(brief.research.question));
  }
  assert.match(packet({ "Problem statement": "Saved" }), /Problem statement: Saved/);
});
