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

Readable in about a minute. Only today's brief is visible.

| Field | Content |
| --- | --- |
| Title, day, theme | Neutral title and the skill being practised. |
| User and moment | One person, their goal, context, what just happened. |
| Existing experience | Current workaround, obstacle, stakes. Facts vs assumptions. |
| Evidence to inspect | A verifiable source or an exact observation for the first minutes. |
| Constraints | One or two limits; any rule that makes a solution ineligible. |
| Deliverable | The smallest experience someone can try; medium open where possible. |
| Success and failure | An observable outcome, comparison with today, a plausible error. Targets labelled as targets. |
| Test task | A short neutral scenario to hand another person. |

Ends with: **"What do you know so far, and what are you assuming?"** No
solutions or test answers in the brief. Hints only on request.

## 6. The session (in the app)

The timer starts when work starts (reading the brief is orientation). Stages
are budgets; move on early when the evidence is there.

| Minutes | Stage | Worksheet fields to fill |
| --- | --- | --- |
| 0–35 | Frame | Problem statement, source, current approach, riskiest assumption, constraint, success measure |
| 35–50 | Compare | Two genuinely different directions (one removes a step or reuses something), choice, trade-off |
| 50–100 | Build | Link or upload of the sketch / sign / storyboard / prototype |
| 100–115 | Evaluate | Task given, first action, hesitation, outcome, comparison, hints given? (or self-review / untested plan) |
| 115–120 | Close | One lesson or open question, one change worth considering later, optional self-score |

- At 100 min: stop adding features. At 115: stop testing and save.
- **Pause** only for a real interruption, with a reason. Thinking, asking for
  help and struggling all count.
- An unfinished session is archived when the local date changes. A new day
  never adds time to an old draft.

**Pre-design questions** (shown in the Frame stage, one or two sentences each):

| Min | Question |
| --- | --- |
| 5 | What went wrong, how often do I actually know it happens, what does it cost? What if nothing changes? |
| 5 | Who struggles most? What just happened? What do they want; what else could explain their behavior? |
| 10 | How do people manage today? Where does it work? What would make switching worthwhile? |
| 5 | What did I observe firsthand vs infer? Which assumption would change everything if wrong? |
| 3 | What limits apply? Who might be excluded? What am I deliberately leaving out? |
| 4 | What behavior shows improvement? Current baseline? What counts as failure or a new problem? |
| 3 | User, situation, obstacle and consequence in one sentence? Does the design question allow many answers? |

Optional templates:

> [Person] struggles to [task] when [situation] because [observed obstacle]. This leads to [consequence].
> How might we help [person] reach [goal] while respecting [constraint]?
> If I change [one thing], I expect [observable behavior]. I would reconsider if [contrary evidence].

**Assumptions:** at least one key assumption and one competing explanation,
each rated low/medium/high on **confidence** (evidence held) and **risk** (how
much changes if wrong). Prioritise high risk + low confidence.

### Evidence rules

| Type | Record | Supports |
| --- | --- | --- |
| Participant test | Task, context, first action, hesitation, result, hints given. Anonymous. | What happened in that session only. |
| Direct observation / source | The action or fact, where, when. | Claims within that observation. |
| Self-review | Steps through the task and one failure case. | An inspection finding, not what others understand. |
| AI critique | Labelled as AI feedback. | Hypotheses to check. Never a simulated participant. |
| Untested | What wasn't checked, who should try it, the task, what result would change the decision. | A plan; no result. |

Never invent a successful test. An honestly interpreted failed test is good work.

### Stopping rule

Stop at the **earlier** of: (1) a tryable prototype + a test attempt or honest
untested note + one specific takeaway; or (2) 120 minutes, whatever exists.
After closing: grading may happen, but no polishing, no score chasing, no
extra time, no new assignment that day.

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
