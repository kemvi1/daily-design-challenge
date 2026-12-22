# Part 5 (Codex): History, streak and share links

**Branch:** `codex/history` · **Read first:** `AGENTS.md`, `docs/spec.md` §3, §10, §11

## Goal

Let the learner look back over past sessions, see their streak, and share one
finished session with someone through a link they can revoke. All work stays
private unless a share link exists.

## What already exists (don't rebuild)

- Sign-in, the proxy and Supabase clients (`src/lib/supabase/`). `/history`,
  `/today`, `/settings` and `/coach` are already sign-in-only in `src/proxy.ts`.
- Today page (part 3): `src/app/today/`, with types in `src/lib/session.ts`
  (`Attempt`, `Brief`, `Artifact`) and Rex's lines in `src/lib/rex.ts`.
- Coach page (part 4): `/coach/[attemptId]` pastes Rex's critique back and
  shows the scorecard (`src/components/coach/scorecard-view.tsx`).
- `src/lib/streak.ts`: `computeStreak(workedDates, today)` (tested in `tests/streak.test.ts`).

| Data | How to read or change it (as the signed-in user; RLS limits it to their own rows) |
| --- | --- |
| Attempts | `from('attempts').select(...)`. Status is `assigned`, `in_progress`, `paused`, `closed`, `archived` (started, never closed) or `missed`. |
| Critiques | `from('critiques').select('attempt_id, total, scorecard, raw_text, created_at')`. Insert-only. `total` is null for a partial score. |
| Shares | Create: `from('shares').insert({ attempt_id }).select('token').single()`. Revoke: `.update({ revoked_at: new Date().toISOString() }).eq('token', t)`. Read own: `select`. |
| Public read | `rpc('get_shared_attempt', { p_token })` works for signed-out visitors (anon key). Returns `local_date, brief, worksheet, artifacts, status, critiques`, or no row for an unknown or revoked token. |

## Build

1. **`/history`**: newest first, one row per attempt with the date, title,
   theme (plus "makeup" if `brief.theme` ≠ `brief.day_theme`), status, time
   worked, self-score and the latest critique total. Missed days appear as
   missed (no detail page needed). Show progress through the pool:
   "N of 30 done" (closed or archived attempts).
2. **`/history/[id]`**: read-only view of one attempt: brief, worksheet
   answers grouped by stage, artifacts (uploaded files download through the
   signed-in storage client, like the Today page does), pauses, time, every
   critique with its scorecard. Links to `/coach/[id]` when closed or archived.
   Reuse the Today page's read-only rendering where you can; don't copy it.
3. **Streak**: worked days = local dates of `closed` or `archived` attempts.
   Use `computeStreak`. Show it on `/today` and `/history`, celebrated in Rex's voice,
   loud at milestones (3, 7, 14, 30). Add the lines to `src/lib/rex.ts`.
   Missing a day resets the streak only; it never skips a challenge.
   Never reward hours worked or screen count (§10).
4. **Sharing** (on `/history/[id]`, closed or archived attempts only):
   - **Share** creates a link `/s/<token>` and copies it. Before the first
     share, say plainly that the link shows the brief, the worksheet, the
     files and the critiques to anyone who has it.
   - List the attempt's active links with **Revoke**.
5. **`/s/[token]`**: public, signed-out page, not added to the proxy's
   protected list. Read-only view of what `get_shared_attempt` returns.
   Add `robots: { index: false }` metadata. Unknown or revoked token → a
   plain "This link isn't active" page (no hint about whether it existed).
   - **Uploaded files:** the bucket is private, so signed-out visitors can't
     read them directly. Add a server action or route that takes the token
     and a file path, finds the share with the secret key client
     (`SUPABASE_SECRET_KEY`, server-only, never sent to the browser), checks
     the share isn't revoked and the path starts with
     `<attempt user_id>/<attempt id>/` **and** is listed in that attempt's
     `artifacts`, then returns a signed URL valid for 10 minutes. Anything else → 404.
6. **Navigation**: simple links between Home, Today and History when
   signed in.

## Rules to respect

- With Cache Components on, server components that read the session or call
  Supabase must sit inside `<Suspense>` (see `node_modules/next/dist/docs/`).
- The secret key must only be used in server code (`import "server-only"`).
- No reviewer notes on the share page or history list (`get_reviewer_notes`
  is for the coach packet only).
- Mobile-friendly, keyboard-accessible, WCAG AA contrast.
- No schema changes expected. If you need one, add a migration under
  `supabase/migrations/` and say so in the PR; don't apply it yourself.
- Put pure logic (grouping, streak display, progress counts) in `src/lib/`
  with tests in `tests/` (`npm test`).

## Done when

- `npm test`, `npm run lint` and `npm run build` pass.
- Signed in: history lists past days, detail shows a closed attempt, streak is right.
- Share → open the link signed out (private window) → see the work and
  download a file → revoke → the link shows "isn't active".
- The PR lists what was checked and includes screenshots with **sample data only**
  (no real briefs in the repo).
