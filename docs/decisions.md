# Decisions log

| Date | Decision | Why |
|------|----------|-----|
| 2026-12-22 | Next.js + TypeScript + Tailwind, hosted on Vercel | Free, simple, auto-deploys from GitHub |
| 2026-12-22 | Branch + PR per task; owner merges | Lets Claude Code and Codex work without overwriting each other |
| 2026-12-22 | Owner's brief adopted as `docs/spec.md`, with the owner's changes below | Single source of product rules for Claude and Codex |
| 2026-12-22 | Every weekday keeps its theme; Sunday is a new Evaluation-themed challenge | Owner preference |
| 2026-12-22 | Challenges form a queue; a missed day's challenge moves to the end; a streak tracks consistency | Nothing is lost; missing only resets the streak |
| 2026-12-22 | Public site, private work, opt-in share links | Owner wants the site public but their work private |
| 2026-12-22 | Problem pool, pre-written briefs and reviewer notes stay out of the public repo | The repo is public; the brief requires revealing one challenge at a time |
| 2026-12-22 | Briefs pre-written; coach = "A+" (claude.ai Project, copy/paste one packet a day); API coach later | Lowest token cost; keep coach step swappable |
| 2026-12-22 | Claude Code and Codex both build the site | Owner correction to the brief |
| 2026-12-22 | Supabase via the Vercel Marketplace integration; env vars synced by Vercel | One account, no keys copied by hand |
| 2026-12-22 | Email-link sign-in (no passwords) | Simplest secure login for one user |
| 2026-12-22 | Briefs reach users only as snapshots copied into their own attempt rows; `challenges` has no client access | Keeps the pool hidden even from the learner |
| 2026-12-22 | Critiques are insert-only rows; closed attempts are read-only (DB trigger + RLS) | Spec §2 "real stopping point" and §7 "original grade stays visible" |
| 2026-12-22 | Schema changes go in `supabase/migrations/`, applied with `npx supabase db push --db-url "$POSTGRES_URL_NON_POOLING"` | One way to change the database for both agents |
| 2026-12-22 | Daily pick: today's theme → oldest missed → any unused → cycle complete (`get_today()`) | Keeps weekday themes while still making up missed days at the end |
| 2026-12-22 | 30 briefs mapped to themes (4–5 each), theme_order ≈ difficulty band; stored only in the database and in gitignored `private/` | Brief pool stays hidden; `scripts/load-briefs.py` reloads them |
| 2026-12-22 | Coach persona "Rex": hype voice, strict scores | Owner's choice; spec §7–§8 standard kept |
| 2026-12-22 | Reviewer notes readable only after closing (`get_reviewer_notes()`) | For the coach packet, never before the attempt |
| 2026-12-22 | Coach panel lives at `/coach/[attemptId]` (component `CoachPanel`); the Today page's "Copy for coach" slot should link there | Keeps part 4 separate from Codex's Today page |
| 2026-12-22 | Rex replies end with a fixed `SCORECARD` block; the app parses it and recomputes totals from the checks | Reliable scores even if Rex's arithmetic slips |
| 2026-12-22 | `npm test` runs pure-logic tests in `tests/` with Node's built-in test runner | No extra test framework needed |
| 2026-12-22 | Today derives active time from the start timestamp and pause intervals. Saves match the last known updated_at revision. | Reloading keeps the timer running and stale tabs cannot silently replace newer work. |
| 2026-12-22 | A session still running or paused at midnight keeps going (no reload); on reload it resumes if touched in the last 2 hours with time left | Late-night sessions should not be archived mid-work |
| 2026-12-22 | History and Today count closed and archived dates for streaks and progress, per Part 5. | Matches the existing streak helper and coach packet. |
| 2026-12-22 | Limit share creation to finished work and updates to revocation. Recheck ownership and attachment membership before signing a download for ten minutes. | The original share policies allowed broader updates. Revoked links must stop issuing new file URLs. |
| 2026-12-22 | Sign-in is email + password (browser can save it); the email link stays for the first sign-in and forgotten passwords and lands on /settings to set a password. Links never create accounts. | Owner did not want to open an email every time |
| 2026-12-23 | Signed-in home follows the owner's wireframe (Golos Text; exact sizes in the part 6 task). History is renamed Gallery. Notebook = own memos + Rex's Keep and Biggest risk saved from each critique, in a private `notes` table. | Owner design |

## 2026-12-23 — Signed-in home and private Notebook

Default sign-in now lands on home so learners can review activity before opening today’s challenge. Home previews the newest 20 notes. Gallery and Notebook read the same private notes so edits stay consistent. Shared sessions omit notes.
| 2026-12-23 | A day is completed only when closed with a design attached (≥1 link or file); everything else in the past is missed (red, no streak). Missed days can be made up any time no session is running (`start_makeup`), and a completed make-up turns its day green. Home fits one screen on laptops. | Owner decision |

## 2026-12-23 — Notebook dates and similarity

Session notes follow the original challenge date, including make-ups. Free notes use the browser’s local date. For a past date without a session, the app records local noon on that date so the note stays on the selected day. This needs a migration because the original insert grant excludes `created_at`. The owner policy remains in force.

Similarity runs in the browser on personal notes only. Single-link clustering uses cosine similarity of at least 0.2. Lines represent average similarity above 0.05 between groups.

## 2026-12-23 — Brief and worksheet v2

New v2 sessions use eight questions and a prototype. Freeze the learner’s success definition at the first Test visit or minute 100 so later edits stay distinguishable from the original expectation. Keep legacy fields and packets readable without migrating saved work.

## 2026-12-23 — Rubric wording

Rubric wording aligned with the owner's question plan: A4 needs the assumption that matters most (team assumption or a deciding rule counts; alternative explanation optional); A5 is the learner's own relevant, observable success measure (no hidden metric); B1 needs two directions, not three; C5 tells failed test, self-review and untested plan apart; blank optional fields cost nothing. Points and categories unchanged. Owner decision.
