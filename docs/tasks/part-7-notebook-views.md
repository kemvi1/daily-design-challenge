# Part 7 (Codex): Notebook: Recent and Similarity views

**Branch:** `codex/notebook` · **Read first:** `AGENTS.md`, `docs/spec.md` §3, §10, §11, and the
home page (`src/app/dashboard.tsx`): the Notebook must look like part of it.
**Commit this task file in your PR.**

## Goal

Redesign `/notebook` from the owner's two wireframes. One page, two views,
switched by a dropdown at the top right:

- **Recent** (default): a month calendar on the left. Clicking a date shows
  that day's project, your personal notes and Rex's notes on the right. Any
  past date can be opened.
- **Similarity**: your **personal notes only** (never Rex's), grouped by how
  similar they are, drawn as bubbles joined by lines, so you can see what you
  keep struggling with or care about most.

## Shared header (both views)

```
Daily Design Challenge                         Home   Gallery   Logout
Notebook                                                    ≡ Recent ▾
```

- Font **Golos Text** everywhere on this page (same `next/font/google` setup as
  the home page; move it to a shared module rather than loading it twice).
- Make the header a shared component (`src/components/site-header.tsx`) and use
  it on the home page too, so both look identical:
  - **"Daily Design Challenge"** is a link to `/`.
  - **Home** (`/`), **Gallery** (`/gallery`), **Logout** (reuse `signOut` from
    `src/app/today/actions.ts`).
  - On the home page keep its current nav sizes; add the Home link there only
    if it fits the home wireframe (it doesn't: keep home as Gallery + Logout).
- The wireframes say "Daily Challenge" and "Galery": use **Daily Design
  Challenge** and **Gallery** (owner's earlier decision).

### Type sizes on the Notebook page (owner's exact specs, CSS px at ≥ 1280 px wide)

| Element | Size |
| --- | --- |
| "Notebook" | 80 |
| "Daily Design Challenge", "Home", "Gallery", "Logout" | 32 |
| "≡ Recent" / "≡ Similarity" dropdown | 32 (not specified; matches the wireframe) |
| Project title (Recent view) | 48 |
| Date under it, e.g. "December 23 2026" | 32 |
| "Personal notes:" and "Notes from Rex:" | 24 |
| Note text | 18–20 (not specified) |

Scale down proportionally below 1280 px (`clamp()`), like the home page.
Same margins as the home page (≈ 5% sides). White background, black text.

## The view switch

- Button at the top right: two short lines (≡ icon) then the current view's
  name. Clicking opens a small dropdown with **Recent** and **Similarity**.
- The view lives in the URL (`/notebook?view=similarity`), so it survives a
  reload and the back button. Default: Recent.
- Accessible: a real button with `aria-expanded`, menu items reachable by
  keyboard, Escape closes it.

## Recent view (wireframe 2)

Layout: calendar box on the left (≈ 47% wide, same card style as the home
page calendar), the day's details on the right, top-aligned with the box.

- **Calendar:** reuse the home calendar. Move it out of `dashboard.tsx` into
  `src/components/calendar.tsx` so both pages share one component and the
  same rules (`workedDates`, `firstDay`, `dayStatus` in `src/lib/`): green for
  completed days, red for missed, ring on today, month arrows.
  - On the home page it keeps its current behaviour (a red day offers
    **Make up this challenge**).
  - In the Notebook, clicking **any date up to today** selects it (selected
    date gets a black ring) and shows its details. Future dates are not
    clickable. Keep the legend, but in the Notebook it reads just
    "Done · Missed" (no "tap to make up").
- **Default selection:** the most recent date that has any note; if none,
  today.
- **Right side for the selected date:**
  - **Project title** (48): the brief title of that day's session. If the day
    has a completed make-up, show that session. If there's no session, show
    "No session".
  - **Date** (32), e.g. "December 23 2026".
  - **Personal notes:** (24) the user's own notes for that day: notes with
    `source = 'me'` tied to that day's session(s), plus free notes (no
    `attempt_id`) whose `created_at` falls on that local date. Each can be
    edited and deleted (reuse `NoteForm` / `NoteList` from
    `src/components/note-list.tsx`). Allow adding a personal note to that day
    (tied to the day's session when there is one). Empty: "No personal notes".
  - **Notes from Rex:** (24) notes with `source = 'rex'` tied to that day's
    session(s). Read-only. Empty: "No notes from Rex yet".
  - For a missed day, also show a small **Make up this challenge** button
    (same `start_makeup` call as the home page).
- A session's day is `makeup_for ?? local_date`.

## Similarity view (wireframe 1)

- Input: the user's notes with `source = 'me'` only. Rex's notes never appear here.
- **Grouping, computed in the browser, no AI and no new paid service:** a pure
  function in `src/lib/notebook/similarity.ts`:
  1. Tokenize each note: lowercase, split on non-letters, drop English stop
     words and words under 3 letters, light stemming (trailing -s, -es, -ing,
     -ed, -ly).
  2. TF-IDF vectors, cosine similarity between notes.
  3. Group with single-link clustering at a threshold (start at 0.2; tune
     with the test fixtures so near-duplicates group and unrelated notes don't).
  4. Each group gets a **label**: its 1–2 highest-weight terms.
  5. Two groups are **linked** when their average cross-similarity is above a
     lower threshold (start at 0.05).
  Deterministic (same notes, same groups and layout). Unit tests with
  fixtures (e.g. several notes about "assumptions"/"testing assumptions"
  group together; a note about "colour contrast" stays separate).
- **Drawing:** SVG, no new dependency. Each group is a light grey circle
  (like the wireframe, ≈ `#d9d9d9`) whose **area grows with its note count**,
  labelled inside with its label and count. Links are blue lines
  (≈ `#5dade2`, 4 px) between circle edges. Lay the circles out
  deterministically without overlaps (e.g. larger groups first on a spiral,
  then nudge apart). Fill the space under the header; no page scroll on a
  laptop.
- Clicking a circle (or Enter on it; circles are focusable buttons with
  `aria-label` "Assumptions, 4 notes") shows that group's notes in a side
  panel or below, newest first, each with its date.
- Fewer than 2 personal notes: friendly empty state ("Write a few personal
  notes to see what keeps coming up").

## Rules to respect

- Notes stay private (RLS already limits them to the owner). Nothing here goes
  on share pages.
- Server components that read the session or Supabase sit inside `<Suspense>`
  (Cache Components; see `node_modules/next/dist/docs/`).
- Keyboard-accessible, visible focus, WCAG AA contrast (black on the light
  green/red circles is fine), works on a phone (calendar then details stacked;
  graph shrinks).
- No schema changes expected. If you need one, add a migration and say so in
  the PR; don't apply it.
- Pure logic (day details assembly, similarity) in `src/lib/` with tests.

## Done when

- `npm test`, `npm run lint`, `npm run build` pass.
- Recent: calendar colours match the home page; clicking a past date shows its
  title, date, personal and Rex notes; add/edit/delete a personal note works.
- Similarity: only personal notes; similar notes share a circle; bigger
  groups are bigger circles; related groups are linked; clicking shows the notes.
- Sizes match the table at 1500 px wide; check 390 px too.
- PR includes screenshots of both views with **sample data only**.
