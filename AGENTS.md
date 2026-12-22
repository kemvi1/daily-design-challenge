# Daily Design Challenge: shared agent instructions

This file is the single source of truth for every AI agent working on this repo
(Codex reads it directly; Claude Code reads it via CLAUDE.md).

## What this is
A public web app for a daily design practice challenge. Each day presents one
challenge, and practice is capped at **2 hours max per day**.
Full product rules live in `docs/spec.md`. Read it before building features,
and ask the owner rather than inventing rules that are not there.

**Never commit** the problem pool, pre-written briefs, reviewer notes, or any
user's work to this public repo. Those belong in the private database.

## Stack
- Next.js (App Router) + TypeScript + Tailwind CSS, in `src/`
- Hosted on Vercel; every push to `main` deploys to production
- Node via nvm (LTS); package manager: npm

## Commands
- `npm run dev`: local dev server at http://localhost:3000
- `npm run build`: production build (must pass before merging)
- `npm run lint`: lint (must pass before merging)

## How Claude Code and Codex share this repo
- Never commit directly to `main`. One task = one branch = one pull request.
- Branch names: `claude/<short-task>` for Claude Code, `codex/<short-task>` for Codex.
- Before starting, `git pull` on `main` and branch from the latest.
- Keep PRs small and focused; describe what changed and how it was checked.
- The owner reviews and merges. Agents do not merge their own PRs.
- Log notable decisions in `docs/decisions.md` (date, decision, why) so the
  other agent knows what was settled.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
