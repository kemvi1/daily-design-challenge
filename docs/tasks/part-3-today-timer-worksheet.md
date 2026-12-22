# Part 3 (Codex): Today page, timer and worksheet

**Branch:** `codex/today-page` · **Read first:** `AGENTS.md`, `docs/spec.md` §3, §5, §6, §11

## Goal

Replace the `/today` placeholder with the page where the learner does the
whole 2-hour session: read today's brief, start the timer, fill in the
worksheet stage by stage, attach work, and close.

## What already exists (don't rebuild)

- Sign-in, session proxy, and Supabase clients: `src/lib/supabase/{client,server}.ts`.
  `/today` is already protected.
- Database (see `supabase/migrations/`). Everything below runs as the signed-in
  user, and row-level security already limits them to their own data.

| Call | What it does |
| --- | --- |
| `supabase.rpc('get_today', { p_local_date: 'YYYY-MM-DD' })` | Returns today's `attempts` row, creating it if needed. Pass the **browser's** local date. Returns `null` when the cycle is complete. |
| `supabase.rpc('start_attempt', { p_attempt: id })` | Starts the session: status `in_progress`, sets `started_at` and `session_number`. Safe to call twice. |
| `supabase.from('attempts').update({...}).eq('id', id)` | Saves `worksheet` (jsonb), `artifacts` (jsonb array), `active_seconds` (0–7200), `pauses` (jsonb array) and `status`. Allowed status moves: `in_progress` ⇄ `paused`, either → `closed`. Closed rows are read-only (the update returns 0 rows). |
| Storage bucket `work` | Upload to `${user_id}/${attempt_id}/${filename}`. Private; max 25 MB per file. |

The brief is in `attempt.brief` (jsonb) with: `title`, `theme`, `day_theme`,
`level`, `user_moment`, `facts[]`, `assumptions[]`, `evidence`,
`constraints[]`, `deliverable`, `success`, `test_task`, `closing_question`.
`theme` can differ from `day_theme` when a missed challenge is being made up.

## Build

1. **Brief view** (status `assigned`): readable in about a minute, using the
   §5 field order. Facts and assumptions visibly separated. Ends with the closing
   question. A **Start** button calls `start_attempt`.
2. **Timer**: counts active time up to 120:00, saved as `active_seconds`
   every ~15 s and on stage changes. It must survive a reload: time keeps
   running from the last saved value while the page is closed, so use
   `started_at` plus saved pauses, not just a client counter.
   - Show the current stage and its budget (§6 table: Frame 0–35,
     Compare 35–50, Build 50–100, Evaluate 100–115, Close 115–120).
   - Nudges at 100 ("stop adding features") and 115 ("stop testing, save").
   - **Pause** asks for a reason (a real interruption) and appends
     `{start, end, reason}` to `pauses`; paused time doesn't count.
   - At 120:00, save and close automatically. No extensions.
3. **Worksheet**: form fields per stage, auto-saved into `worksheet` (debounced).
   - Frame: the 7 pre-design questions (§6), each with a short answer box,
     plus the three optional sentence templates. Problem statement, source,
     current approach, riskiest assumption, constraint, success measure.
     One assumption and one competing explanation, each with
     confidence (low/med/high) and risk (low/med/high).
   - Compare: three directions, the chosen one, the trade-off.
   - Build: artifact links (URL + label) and uploads (to the `work` bucket);
     both stored in `artifacts`.
   - Evaluate: evidence type (participant / observation / self-review /
     untested), task given, first action, hesitation, outcome, comparison,
     hints given (yes/no). The untested option asks for the §6 "untested" fields.
   - Close: one lesson or open question, one change worth considering later,
     optional self-score (0–50).
   - The learner can move between stages freely; the stage indicator follows
     the timer, not the form.
4. **Close**: a **Close session** button (confirm dialog) sets
   status `closed`. After closing, show the work read-only and a
   "Done for today" state. (The **Copy for coach** button is part 4 and is
   built by Claude. Leave a clearly marked slot for it.)
5. **Rex's voice** for kickoff, nudges and the close: upbeat, casual, game-like,
   e.g. "Day 7, LET'S GO! 🔥", "30 minutes left! You're cooking.",
   "Time's up! Ship it. Done beats perfect." Rex never invents rules; he
   announces the brief's own constraints. Keep his lines in one file
   (`src/lib/rex.ts`) so they're easy to edit.

## Rules to respect

- One session per day; never reopen a closed attempt; no extra time.
- Mobile-friendly; keyboard-accessible; visible focus; meets WCAG AA contrast.
- With Cache Components on, any component that reads the session or calls
  Supabase on the server must sit inside `<Suspense>` (see the Next.js docs in
  `node_modules/next/dist/docs/`). Client components can use the browser client.
- No new tables. If you need a schema change, add a migration under
  `supabase/migrations/` and say so in the PR; don't apply it yourself.

## Done when

- `npm run build` and `npm run lint` pass.
- Signed in locally: brief → Start → fill a few fields → reload (data and timer
  survive) → pause with a reason → close → read-only view.
- PR describes what was checked, with screenshots of each state.
