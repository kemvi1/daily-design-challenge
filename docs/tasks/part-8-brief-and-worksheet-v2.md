# Part 8: new brief format and worksheet (v2)

Owner-approved on 2026-12-23. Build on a branch `codex/worksheet-v2`, open one PR, do not merge.
Read `AGENTS.md`, `docs/spec.md` §5–§7 and §11, and the Next.js docs in `node_modules/next/dist/docs/` before coding.

**Why:** the owner rewrote how a daily brief looks and which questions the learner answers. Briefs become shorter, more realistic product scenarios. The worksheet drops to **eight core questions plus one prototype upload** across five tabs, with optional extras that never block or cost points.

**Never commit problem content.** The new problem pool is written privately and loaded straight into the database by Claude. Use only the sample brief in this file (it is fictional and retired) in tests and screenshots.

---

## 1. Brief format v2 (data + display)

`challenges.brief` and `attempts.brief` are `jsonb`; no migration is needed. A v2 brief has `"format": 2`. **Old briefs (no `format`) must keep rendering exactly as today** (Gallery, shares, coach packet). Keep the existing `BriefView` as the legacy view and add a v2 view; pick by `format`.

```ts
type Inline = string; // may contain **bold** and *italic* only; render as text, never as HTML
type Block =
  | { p: Inline }
  | { quote: Inline[] }                 // a screen/message/log, one line per item
  | { list: Inline[] }
  | { table: { head: Inline[]; rows: Inline[][] } };
type BriefV2 = {
  format: 2;
  title: string; theme: string; day_theme: string; level: string; // as today
  practice_label: Inline;     // e.g. "Practice condition · The department, records, comments and rules are fictional."
  role_goal: Block[];         // heading "Your role and goal"
  today: Block[];             // heading "How it works today"
  team_assumption: Block[];   // heading "What the team assumes" (1, rarely 2, short paragraphs)
  can_change: Block[];        // heading "What you can change"
  assignment: Inline;         // shown as a bold "Assignment" line at the end
  sources: { label: string; url: string; note?: string }[]; // collapsed "Sources (optional)" under the brief
  research?: { question: Inline; evidence: Inline };         // used only in Research practice mode
};
```

Display order: title · theme · level line, the italic practice label, the four headings, **Assignment**, then a collapsed `<details>` "Sources (optional)" (links open in a new tab, `rel="noopener noreferrer"`). No closing question. Use a tiny safe renderer for `**`/`*` (no `dangerouslySetInnerHTML`). Tables must scroll horizontally on phones.

Sample v2 brief for tests (retired, fictional):

```json
{"format":2,"title":"Halfway through camp sign-up","theme":"Identifying the problem","day_theme":"Everyday friction","level":"1",
 "practice_label":"Practice condition · The department, records, comments, and rules are fictional.",
 "role_goal":[{"p":"You design online forms for Riverside Parks & Recreation. Registration opened Monday. By Tuesday, staff had taken 41 calls from parents reporting lost work."},{"p":"The city wants more families to finish without losing any required health information."}],
 "today":[{"table":{"head":["Page","Sessions reaching page","Median time"],"rows":[["1 · Parent","1,000","1 min"],["3 · Health","910","14 min"],["4 · Payment","540","3 min"]]}},{"quote":["Your session has expired. Please start again."]}],
 "team_assumption":[{"p":"Most parents register on a phone. The report gives no device breakdown."}],
 "can_change":[{"p":"City policy clears entries after 20 minutes without a field edit or page change."},{"list":["Advance email","Start page","Form wording and help text"]}],
 "assignment":"Choose one moment to improve and make the smallest change a parent can try.",
 "sources":[{"label":"W3C · Understanding Timeouts","url":"https://www.w3.org/WAI/WCAG22/Understanding/timeouts"}],
 "research":{"question":"Where do real camp registration forms warn about time limits?","evidence":"Two screenshots of real registration start pages, each with a one-line note."}}
```

## 2. Practice mode (chosen before starting)

On the brief screen, before **Start**, a small control: **Standard** (default) · **Interview practice** · **Research practice** (the last only when the brief has `research`). Save it as `worksheet.mode` when the session starts; it can't change afterwards. Show a one-line description under the control:

- Standard: "Work from the brief's evidence."
- Interview practice: "Ask Rex clarifying questions. If something isn't in the brief, state an assumption and how you'd check it."
- Research practice: "Gather your own evidence for the research question, inside the 2 hours." In this mode show the brief's research question and expected evidence above Frame.

## 3. Stages and timer

Rename stages in `src/lib/session.ts`: **Frame 0–35 · Ideate 35–50 · Build 50–100 · Test 100–115 · Reflect 115–120** (budgets unchanged). Update every reference. Old saved rows still open.

## 4. Worksheet v2 (new sessions)

New sessions (v2 brief) use the new worksheet; sessions whose worksheet already has legacy keys keep the legacy worksheet/review so nothing saved is lost. Prompts are exact user-facing copy (bold = question, then short helper text visible above the field). Accept bullets, sketches, short notes. Nothing optional blocks navigation.

**Frame**
1. **Where does the task break down?** — Point to one detail that led you there. → `breakdown`
2. **Which assumption matters most to your decision?** — Choose one from the brief, challenge it, or add your own. Consider what would change if it were wrong. → `assumption`
3. **What would you observe if this worked better than it does today?** — Define success in your own words before testing. A specific behavior or a meaningful number can work. → `success`
   - Optional, collapsed: "More assumptions or another explanation" → `frame_extra`

**Ideate** (keep the learner's `success` and the brief's "What you can change" visible in a side/top panel)
- Optional "Set a direction" (one field): a toggle **How might we…?** (default) / **North Star vision** / **Skip**. Placeholders: "How might we help [person] achieve [goal] when [obstacle]?" and "I can [achieve my goal] without having to [deal with the obstacle]." Preserve both texts when switching. → `direction_kind`, `hmw`, `north_star`
4. **What are two different ways you could help?** — Write a line, sketch each idea, or refer to sketches by number. Add a third idea if useful. → `ideas`
   - Optional "Try a method": featured method rotates by `session_number % 4` (Crazy 8s, Analogous inspiration, Worst possible idea, Storyboarding; instructions from the table below); the others are one click away. → `method`, `method_notes`
5. **Which idea would you test first, why, and what would you give up?** — Compare both ideas against the same goal and constraint. → `choice`
   - Optional hint, collapsed: "Desirability: would people benefit? · Feasibility: can the team deliver it? · Viability: can the organization sustain it?"

| Method | Instructions |
| --- | --- |
| Crazy 8s | Sketch eight rough ideas in eight minutes, one per box. Pick two to compare. |
| Analogous inspiration | Find another setting where someone faces a similar decision. Borrow a useful principle and adapt it to this situation. |
| Worst possible idea | Imagine two ways to make the task frustrating. Reverse each one to find a possible improvement. |
| Storyboarding | Sketch the moments before, during, and after the interaction. Change one step and draw a second path. |

**Build**
- **Share what someone can try.** — A sketch, screenshot, file, link, or prototype reference. Focus on the smallest part needed to test the decision. (Existing upload/link UI.) Optional description → `build_note`

**Test**
6. **What task are you testing?** — Describe the goal without revealing the steps or expected answer. → `test_task` (starts blank; v2 briefs supply no task)
- Choose one evidence type → `evidence_type`: **Participant test** · **Self-review** · **Still untested**. Show only the matching question 7 → `result`:
  - Participant test: **What did the person do, and how did it compare with your definition of success?**
  - Self-review: **What could you check yourself, and what still needs another person?**
  - Still untested: **What would you test next, and what result would change your mind?**
- Show "Your definition of success (written before testing)" read-only above question 7: the value of `success` snapshotted into `success_before_test` the first time the Test tab is opened or the Test stage is reached (whichever first). If `success` later differs, show both "Original" and "Revised"; never overwrite the snapshot.
- Helper line: "Keep what you saw separate from what you expected. One test can reveal a problem; broader claims need more evidence."

**Reflect**
8. **What is one thing you would keep or change, and why?** → `takeaway`. Optional self-score (existing).

**Always available:** an "Add notes or a source" action on every tab → `notes`.

**Finish early:** allow closing before 120 minutes once there is at least one artifact, a non-empty `result` (any evidence type), and a non-empty `takeaway`. Otherwise explain what's missing. At 120 minutes save and stop as today.

Remove for v2 sessions: the seven Frame pre-design prompts and their templates, confidence/risk ratings, "first action / hesitation / hints given", and the repeated close questions.

## 5. Rex packet and instructions

- `src/lib/coach/packet.ts`: for v2 briefs, include practice label, the four sections, assignment and (in research mode) the research question; include `mode`; list worksheet answers under their question text in tab order, the evidence type, and `success_before_test` vs `success` when they differ. Keep legacy output unchanged for old attempts. Update tests.
- `docs/coach/rex-project-instructions.md`: add a short "Practice modes" section: in Interview practice, answer Kevin's clarifying questions from the brief only and say plainly when something is unknown; in Research practice, judge whether evidence answers the stated research question and that outside claims carry a short source note. Before the test, ask one focused question at a time and leave the success definition to Kevin. Do not change the rubric (PR #17 handles wording).

## 6. Spec, tests, checks

- Update `docs/spec.md` §5 (brief) and §6 (stages, questions, modes, finish early) to match this file; add a line to `docs/decisions.md`. Leave §7 to PR #17.
- Tests: v2 brief rendering helpers (inline bold/italic safe), worksheet v2 key mapping, success snapshot rule, stage names, packet v2 and legacy.
- `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build` pass. Screenshots (desktop + phone) of the v2 brief and each tab using the sample brief only. Golos font and site header as on other pages.
