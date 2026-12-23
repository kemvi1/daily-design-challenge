# Part 6 (Codex): Home page, Notebook and Gallery

**Branch:** `codex/home` · **Read first:** `AGENTS.md`, `docs/spec.md` §3, §10, §11

## Goal

When the signed-in learner opens the site, they land on a home page that
greets them, shows their streak, a month calendar of finished and missed days,
their Notebook, and a **Start Challenge** button. **History is renamed Gallery**.
The owner drew a wireframe; follow it exactly (layout below).

## Wireframe (desktop, ~1500 × 1000 frame)

```
Daily Design Challenge                                 Gallery   Logout
Welcome back Kevin!
2x Streak

Task remaining:                         Notebook
┌──────────────────────────┐            ┌──────────────────────────┐
│  month calendar          │            │  notes                   │
└──────────────────────────┘            └──────────────────────────┘

                          Start Challenge
```

- Header row: site name top left; **Gallery** and **Logout** top right.
- Below, left-aligned: the welcome line, then the streak line directly under it.
- Two equal boxes side by side (each ≈ 38% of the width, large gap between),
  each with its label above it, left-aligned with the box.
- **Start Challenge** centred below the boxes, plain text style (no filled
  button in the wireframe; give it a visible hover and focus state).
- White background, black text. The red rectangles in the wireframe are
  placeholders for the two boxes, not a colour to use.

### Type (owner's exact specs)

Font: **Golos Text** for the whole page, loaded with `next/font/google`
(`Golos_Text`). Sizes at desktop width (≥ 1280 px), in CSS px:

| Element | Size |
| --- | --- |
| "Welcome back Kevin!" | 80 |
| "Daily Design Challenge" (top left) | 32 |
| "2x Streak" | 40 |
| "Task remaining:" and "Notebook" labels | 35.32 |
| "Start Challenge" | 40 |
| "Gallery" and "Logout" | 40 (not specified; matches the wireframe) |

Below 1280 px scale these down proportionally (e.g. `clamp()`), and on phones
stack the two boxes. Keep the order: Calendar, then Notebook.
The wireframe's "Galery" is a typo: use **Gallery**.

## Build

1. **Home (`/`) when signed in.** Signed-out visitors keep the current public
   landing page. Signed in, show the wireframe page:
   - **Welcome back {name}!** The name is the user's `display_name` in
     Supabase user metadata. With no name: "Welcome back!".
   - **{n}x Streak** from `computeStreak` (closed or archived dates), live
     from the database on each visit. 0 shows "0x Streak".
   - **Logout** signs out (reuse `signOut` from `src/app/today/actions.ts`)
     and returns to `/`.
2. **Task remaining: month calendar** (like a Google Calendar month grid).
   - Current month, Monday-first week, previous/next month arrows.
   - Every date number is **black**. A date with a **closed or archived**
     attempt gets a **green circular highlight** behind the number; a
     **missed** date gets a **red circular highlight**. Today, unfinished
     days and future days have no circle (today may get a thin outline ring).
   - Circles must keep the black number readable (WCAG AA contrast: use light
     green/red fills, e.g. Tailwind green-200 / red-200, or check another pair).
   - Each circle has an accessible label, e.g. "Dec 22, done" / "Dec 21, missed".
   - A plan start/end date is **not** needed now; leave room to add it later.
3. **Notebook.** Uses the new `notes` table (below).
   - The home box shows the newest notes (scrolls inside the box) and a small
     "Add a note" field. Rex's notes show a small "Rex" tag and link to their session.
   - `/notebook` shows all notes, newest first, with edit and delete.
   - **Rex's key points go in automatically:** when a critique is saved
     (`saveCritique` in `src/lib/coach/actions.ts`), add its **Keep** and
     **Biggest risk** sections as two notes with `source: 'rex'` and the
     attempt's id. Extract them with a pure function in `src/lib/coach/`
     (Rex's reply format is in `docs/coach/rex-project-instructions.md`; the
     headings may be bold, numbered or plain). If a section isn't found, skip it.
     Tests in `tests/`.
4. **Gallery = renamed History.** Move `/history` → `/gallery` and
   `/history/[id]` → `/gallery/[id]`; `/history...` redirects to `/gallery...`.
   Update the nav, links and `src/proxy.ts` (`/gallery` and `/notebook` must be
   sign-in only). On each session's page add **"Note to self"**: notes with that
   attempt's id, `source: 'me'`, add/edit/delete. Rex's notes for that session
   show there too.
5. **Name setting.** On `/settings`, add "Your name" saved with
   `supabase.auth.updateUser({ data: { display_name } })`.
6. **Start Challenge** links to `/today` (the existing page, unchanged).

## Data: `notes` table (migration in this PR; Claude applies it once merged)

`supabase/migrations/20261223000000_notes.sql`. Columns: `id`, `user_id`
(defaults to the signed-in user), `attempt_id` (optional; must be the user's
own attempt), `source` (`'me'` or `'rex'`), `body` (1 to 4000 characters),
`created_at`, `updated_at`. Clients may insert `attempt_id, source, body`,
update `body` only, and delete; each user sees only their own notes.

```ts
supabase.from("notes").insert({ body, attempt_id, source })
supabase.from("notes").select("id, body, source, attempt_id, created_at").order("created_at", { ascending: false })
supabase.from("notes").update({ body }).eq("id", id)
supabase.from("notes").delete().eq("id", id)
```

## Rules to respect

- Server components that read the session or Supabase sit inside `<Suspense>`
  (Cache Components; see `node_modules/next/dist/docs/`).
- Keyboard-accessible, visible focus, WCAG AA contrast, works on a phone.
- Notes are private: never on share pages (`/s/...`) unless already part of
  what `get_shared_attempt` returns (it doesn't return notes).
- Pure logic (calendar grid, day colours, Rex section extraction) in
  `src/lib/` with tests (`npm test`).

## Done when

- `npm test`, `npm run lint`, `npm run build` pass.
- Signed in, the home page matches the wireframe at 1500 px wide; check 390 px too.
- Calendar shows green for done and red for missed days on real data.
- Add, edit, delete a note; saving a critique adds Rex's Keep and Biggest risk.
- `/history` redirects to `/gallery`; note to self works on a session page.
- PR includes screenshots with **sample data only** (no real briefs).
