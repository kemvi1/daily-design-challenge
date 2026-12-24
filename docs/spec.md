# Product spec: Daily Design Challenge

Source: the owner's brief ("Daily Design Challenge, a practice brief for
Claude"), plus the owner's decisions of 2026-12-22. Where they differ, the
decisions win. Agents: read this before building any feature, and ask the
owner rather than inventing rules that are not here.

> **Kept out of this public repo on purpose:** the problem pool (the list of
> problem leads), the pre-written briefs, and the reviewer calibration notes.
> The owner keeps the original brief privately; in the app these live in the
> private database and are shown one at a time. Never commit them.

---

## 1. What the practice is for

A daily product-design practice for one learner (the owner). Success means the
learner can explain **who struggled, what they chose, what they gave up, and
what evidence would change their mind**, even when the prototype is crude or
the test goes badly.

Five skills, practised over a 30-session cycle:

1. **Problem discovery:** spot a specific obstacle; separate observation from explanation.
2. **Product judgment:** does it matter, what already works, is a smaller fix enough.
3. **Design range:** signs, services, processes, objects, messages, interfaces all count.
4. **Evaluation:** test a risky assumption with a task someone can attempt.
5. **Communication:** reasoning, limits of evidence, and the next decision, in plain language.

After 30 sessions, help pick up to three projects for deeper portfolio work,
favouring an interesting decision and honest evidence over polish.

## 2. Fixed rules

| Rule | In practice |
| --- | --- |
| A fresh problem each session | Yesterday's unfinished work never becomes today's assignment. |
| **2 hours max** | Research, ideas, making, testing and reflection all fit in 120 minutes. Finishing early is good. |
| One focused outcome | One user, one situation, one task, one critical decision. Something a person can try. |
| Independent thinking | The learner generates and picks ideas. The coach clarifies, probes and critiques; it never designs. |
| Consistent grading | Five categories × 10 points = 50, against the published checks (§7). |
| A real stopping point | Once closed, the submission and grade stay readable but are never edited. No minimum score to move on. |

## 3. Schedule, queue and streak (owner decisions)

- **Weekday themes are fixed.** Each session uses the theme of the weekday it is done on:

  | Day | Theme | Decision to practise |
  | --- | --- | --- |
  | Monday | Everyday friction | Which repeated step actually causes the delay? |
  | Tuesday | Existing products | What can change in one step while keeping what people rely on? |
  | Wednesday | Accessibility | Can someone still do the task with larger text, a keyboard, or limited dexterity? |
  | Thursday | Behavioral psychology | What competing explanation fits a choice that looks irrational? |
  | Friday | Business and operations | Can it improve without more work for staff? |
  | Saturday | Creative constraints | Can the outcome improve without a new screen or download? |
  | Sunday | Evaluation | A **new** challenge that compares today's experience with a proposed change on the same task. |

- **The cycle is a queue of challenges, not calendar dates.** One challenge is
  offered per local date and stays the same if the app is reopened that day.
- **Missed day:** that day's challenge is not lost and nothing piles up. It
  moves to the **end of the queue** and is done after everything else. The
  next day continues normally with its own theme.
- **How today's challenge is picked** (implemented in `get_today()`): the next
  unused challenge of today's theme; if that theme has none left, the oldest
  missed challenge; then any unused challenge; otherwise the cycle is complete.
  A day opened but never started counts as missed. A day started but not
  closed is archived when the date changes.
- **Completed day (owner decision, 2026-12-23):** a day counts only when its
  session was **closed with the design turned in** (at least one link or file
  attached). Anything else in the past (never opened, never started, left
  unfinished, or closed with nothing attached) is **missed**: red on the
  calendar and no streak credit.
- **Make-ups:** any missed day since the first session can be made up at any
  time, as long as no other session is running. A make-up uses that day's
  challenge (or the challenge deferred from it), has its own 2-hour cap, and
  when it is completed the day turns **green** and counts for the streak.
- **Streak:** consecutive local dates that are completed (including by a
  make-up). Missing a date resets it. The streak is shown on the dashboard
  only; it never affects grades.
- **Difficulty** rises with the session count, not the date:

  | Sessions | Main skill | Added expectation |
  | --- | --- | --- |
  | 1–7 | Identifying the problem | One breakdown in an observable task, distinguished from a symptom. |
  | 8–14 | Behavior and access | An unfamiliar user, an access need, or a different context. |
  | 15–21 | Trade-offs | Competing needs; who pays the cost of the decision. |
  | 22–30 | Product strategy | What deserves attention first, and what evidence would change that. |

  The decision gets harder; the deliverable stays small; the grading scale never changes.

## 4. Choosing a problem

Each brief comes from the private problem pool. Before a brief is issued it
must pass three checks:

- **Reality:** a real experience, with a checkable source or an observation the
  learner can make. State what the source can and cannot support.
- **Scope:** inspect, build the decisive part, and attempt a test within 2 hours.
  No research teams, special access or production infrastructure.
- **Openness:** several solutions plausible; the medium is left open.

**Novelty check:** compare with history on *who decides, what they need to do,
where it breaks down, how success is observed.* A new setting with the same
question is a repeat. If a lead cannot be checked or physically reached that
day, swap in another lead with the same theme. Label invented names, times and
rules as practice conditions. Never invent quotes, statistics, policies or
proof that a problem is widespread.

## 5. The brief (shown before the timer)

Only today's brief is visible before starting. Aim for a minute of reading.
A v2 brief (`format: 2`) presents a product scenario in this order.

| Part | What the learner sees |
| --- | --- |
| Title, theme and level | The situation and skill being practised. |
| Practice label | An italic line identifying fictional details. |
| Your role and goal | Who the learner designs for and what needs to improve. |
| How it works today | The current experience and available evidence. |
| What the team assumes | One or two short paragraphs separating assumptions from facts. |
| What you can change | The scope of the decision and constraints. |
| Assignment | A bold line asking for the smallest change someone can try. |
| Sources (optional) | Collapsed links with optional notes. Links open in a new tab. |

Sections support paragraphs, quoted lines, lists and horizontally scrollable
tables. Inline text allows bold and italics only. The learner supplies their
own success definition and test task. There is no closing question. Only
Research practice reveals the optional research question and expected evidence.

The brief stays with the attempt. Briefs without a format keep their original
presentation and coach packet. Existing worksheets with legacy answers keep
their original fields, including in Gallery and shared reviews.

## 6. The session (in the app)

### Practice modes

Read the brief and choose a mode before pressing **Start**. The choice is
saved in `worksheet.mode` and stays fixed once the timer starts.

- **Standard** (default). Work from the brief's evidence.
- **Interview practice**. Ask Rex clarifying questions. If something is
  unknown, state an assumption and how you would check it.
- **Research practice** (only for briefs with research). Frame shows the
  research question and expected evidence. Gather evidence within the same
  two hours and add a short source note for outside claims.

### Worksheet

The clock tracks active time. The five tabs are freely accessible and their
budgets are guides. Bullets, sketches and short notes are welcome. Optional
work never blocks navigation or costs points.

| Minutes | Tab | Core questions and artifact |
| --- | --- | --- |
| 0–35 | Frame | 1. Where does the task break down? 2. Which assumption matters most to your decision? 3. What would you observe if this worked better than it does today? |
| 35–50 | Ideate | 4. What are two different ways you could help? 5. Which idea would you test first, why, and what would you give up? |
| 50–100 | Build | Share what someone can try. Attach a sketch, screenshot, file, link or prototype reference. |
| 100–115 | Test | 6. What task are you testing? 7. Answer the question for the selected evidence type below. |
| 115–120 | Reflect | 8. What is one thing you would keep or change, and why? |

- **Frame** ties the breakdown to one detail. Consider what would change if
  an assumption were wrong. Define success as a behavior or meaningful
  number. Extra assumptions or another explanation are optional.
- **Ideate** keeps the success definition and “What you can change” visible.
  Compare two ideas against the same goal and constraint. A third is optional.
  “Set a direction” offers How might we…?, North Star vision or Skip and
  keeps both drafts. “Try a method” features one of Crazy 8s, Analogous
  inspiration, Worst possible idea and Storyboarding by session number
  modulo four. All four, method notes and a comparison hint are optional.
- **Build** focuses on the smallest testable part. A description is optional.
- **Test** starts with a blank task. Describe the goal without giving away
  steps or the expected answer. The first visit to Test or the 100-minute
  mark, whichever comes first, snapshots `success` into `success_before_test`
  even if blank. Show this read-only above question 7. If Frame changes,
  show Original and Revised together and keep the original intact.
- **Reflect** offers an optional self-score out of 50.
- **Add notes or a source** opens the same optional session notes on every tab.

### Evidence for question 7

| Evidence type | Question |
| --- | --- |
| Participant test | What did the person do, and how did it compare with your definition of success? |
| Self-review | What could you check yourself, and what still needs another person? |
| Still untested | What would you test next, and what result would change your mind? |

Keep observations separate from expectations. Keep participants anonymous.
One test can reveal a problem. Broader claims need more evidence. Label AI
feedback as hypotheses to check. Never invent a test or use a simulated
participant as evidence. An honestly interpreted failed test is good work.

### Timing and stopping

- At 100 minutes, stop adding features. At 115, stop testing and save.
- Pause only for a real interruption and give a reason. Thinking, asking
  for help and struggling count as practice.
- **Finish early** requires at least one attached link or file, a nonblank
  result for any evidence type and a nonblank takeaway. Explain any missing
  items. At **120 minutes** save and close whatever exists automatically.
- After closing, the work is read-only. Grading may follow. A new date
  never adds time to a draft or reopens a closed submission.

## 7. Grading (50 points)

Five categories × five checks. Each check scores **0** (absent, contradicted
or unsupported), **1** (addressed but incomplete; say what is uncertain) or
**2** (clearly met; point to the detail). Show the arithmetic.

**A. Problem definition**
1. Specific user, situation and task. 2. Concrete obstacle and consequence.
3. Observation/source shows the current experience and breakdown.
4. Facts vs guesses, and the assumption that matters most to the decision. A
team assumption earns full credit when its importance is explained; if a stated
rule settles the decision, a clear explanation of that rule is enough. An
alternative explanation is welcome but never required.
5. A success measure in the learner's own words that is relevant, observable
and useful for comparison with today. There is no hidden preferred metric.

**B. Creativity**
1. Two meaningfully different directions (layout/colour variants = one). A
third idea, a named method, a North Star or a "How might we" are optional.
2. One simplifies or reuses an existing resource. 3. Ideas fit the obstacle
and context (a familiar solution can score 2). 4. Options compared on the same
criteria. 5. Choice justified, rejections and accepted trade-off named.

**C. Usability and accessibility**
1. User can tell where to begin and what next. 2. Supports the whole critical
task; outcome understandable. 3. One meaningful access need for the medium.
4. Handles a likely mistake/exception with a way forward. 5. A relevant test
or repeatable inspection against the success measure; conclusion within evidence.
A failed test, an honest self-review and an untested plan are told apart;
accurate interpretation earns credit even when the design fails.

**D. Feasibility**
1. Respects every mandatory constraint. 2. Workable with the stated tech,
materials, time, budget. 3. Who supplies information and maintains it.
4. What people must do differently and why they'd accept it.
5. A material cost or risk (workload, privacy, bad data, exclusion) and its trade-off.

**E. Visual design and execution** (judged in the chosen medium; paper can score 10)
1. Most important info/action easiest to find. 2. Clear, consistent wording,
labels, units. 3. Type, spacing, contrast or physical cues suit the setting.
4. States, timing, feedback, handoffs are clear. 5. Can be tried without narration.

### Fair-scoring rules

- Grade only what was submitted and can be inspected; cite it. No points for intentions.
- Credit evidence and reasoning wherever they appear in the worksheet. A blank
  optional field costs no points. Never require an invented extra assumption.
- Unopenable files: mark checks *unverified*, ask for the same version, report
  points out of what was inspectable; never a zero for a tool failure.
- A plan alone: max 1 on C5. A self-check can earn 2 only for what it genuinely tests.
- Broken mandatory constraint: flag *constraint missed*, quote it, D1 = 0, no other penalty.
- Charge each weakness once. No deductions for being a beginner, working
  alone, low-tech choices or stopping early.
- Time rule is separate from quality. Skipped days have no score and no average.
- Stable standard: taste, previous scores and the coach's preferred solution
  earn nothing. Score changes need new evidence or a correction; the original stays visible.

## 8. Critique format

Direct and professional, like a design review for a junior designer. Look at
the artifact before the explanation. Seen vs predicted kept separate. At most
one focused question at a time.

1. **Verdict:** two sentences: what it enables, what's uncertain.
2. **Scorecard:** five rows (checks, subtotal, main reason) + total /50 or a labelled partial.
3. **Keep:** one decision that works and why it matters to the user.
4. **Biggest risk:** the assumption most likely to undermine it, tied to a detail.
5. **Trade-off:** one overlooked cost and who bears it.
6. **One future test:** neutral task, success measure, what would change the recommendation.
7. **Close:** "Done for today." Follow-up questions are answered without reopening the project.

No generic praise, taste as fact, long lists of nits, or "users will love this".

## 9. Optional redo

On sessions **7, 14, 21, 28**, the fresh brief is shown first; before the
timer the learner may instead revisit one earlier submission. Never both.
Unused redos don't accumulate.

- **Eligible:** a project whose close recorded a "change worth considering
  later" tied to a failed task, an unresolved high-risk assumption or specific
  feedback, and that has never been redone. "Make it nicer" doesn't qualify.
- **Counting:** a redo day counts as one session; the declined fresh brief
  goes back into the queue.
- **Budget:** 15 review evidence · 15 compare fixes · 50 build one change ·
  25 retest · 15 compare and close.
- Original stays intact. Same task and measure. No baseline → test both or
  record *inconclusive*. Same rubric; unchanged evidence carried forward and
  labelled; no demand for three new concepts.
- Result: **better / worse / unchanged / inconclusive** with one reason; both
  grades shown separately. The project is then retired from daily practice.

## 10. Records, review and cycle end

Each attempt keeps together: date, brief, constraints, evidence, assumptions,
alternatives, decision, prototype links/files, test status, outcome,
reflection, time spent, critique. A redo is a separate version linked to its original.

- **Every 7 sessions:** the critique adds one repeated strength and one
  recurring weakness, citing specific attempts (or says evidence is too thin).
- **After 30:** which decision improved (early vs late evidence), which
  assumption keeps going unchecked, which projects merit deeper research.
- Never reward hours spent, screen count or attendance.

## 11. The app (owner decisions)

- **Public site, private work.** Anyone can visit; each learner's work is
  private by default, visible to others only through a share link the learner
  creates (and can revoke). Requires sign-in and a database.
- **Single user for now**, but nothing should make more users impossible later.
- **Everything happens in the website:** today's brief, the timer with stage
  budgets, the worksheet and pre-design questions as form fields, links or
  uploads for work files, history, streak, and critiques.
- **Briefs are pre-written** from the private pool and stored privately, so
  no AI call is needed to start a day.
- **Coach = option "A+":** the coach runs in a claude.ai Project (owner's
  Claude plan, no API cost) with its own name and voice, set up with this
  spec's coaching and grading rules. Daily flow: **Copy for coach** in the
  app → paste into the Project → paste the reply back → the app stores it
  and renders the scorecard. Use a new chat per day to save tokens. The
  copy packet must be compact: brief summary + worksheet answers + links, not
  the whole history.
- **The coach is "Rex"**: playful and hype, treats each challenge like a game,
  loud about streaks and wins, watches the 2-hour cap like a teammate rather
  than a drill sergeant. Rex's voice is used for kickoffs, timer nudges, the
  close and streak celebrations. **The critique keeps the §7–§8 standard:**
  Rex delivers it in his voice, but scores, deductions and the biggest risk are
  exactly as strict, and hype never raises a score. Rex announces the brief's
  own constraints; he never invents extra rules.
- **Later option "C":** design the coach step as a swappable piece so it can
  later call the Claude API from inside the app (≈ cents per critique) without
  a rewrite.
- Works on laptop and phone.

## 12. Calibration example (public part only)

The owner has already done a WashU study-pod exercise ("Can I take this call
here?": a walk-in deciding whether a pod is free for a whole call, with no new
hardware allowed). **Do not assign it again.** Its reviewer notes are private.
