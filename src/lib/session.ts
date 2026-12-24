import type { BriefV2 } from "./brief";

export const stages = [
  ["Frame", 0, 35],
  ["Ideate", 35, 50],
  ["Build", 50, 100],
  ["Test", 100, 115],
  ["Reflect", 115, 120],
] as const;
export type Stage = (typeof stages)[number][0];
export const limit = 7200;
export function stageAt(seconds: number) {
  return stages.find(([, , end]) => seconds < end * 60) ?? stages[4];
}
export function localDate(date = new Date()) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
export type Pause = { start: string; end: string | null; reason: string };
export type Artifact =
  { label: string; url: string } | { label: string; path: string };
export type Brief = LegacyBrief | BriefV2;
export type LegacyBrief = {
  format?: undefined;
  title: string;
  theme: string;
  day_theme: string;
  level: string;
  user_moment: string;
  facts: string[];
  assumptions: string[];
  evidence: string;
  constraints: string[];
  deliverable: string;
  success: string;
  test_task: string;
  closing_question: string;
};
export type Attempt = {
  id: string;
  user_id: string;
  local_date: string;
  updated_at: string;
  /** Set on a make-up: the missed date it makes up. */
  makeup_for?: string | null;
  session_number: number | null;
  status:
    "assigned" | "in_progress" | "paused" | "closed" | "archived" | "missed";
  started_at: string | null;
  active_seconds: number;
  pauses: Pause[];
  brief: Brief;
  worksheet: Record<string, string>;
  artifacts: Artifact[];
  self_score: number | null;
};
export function elapsed(
  a: Pick<Attempt, "started_at" | "status" | "active_seconds" | "pauses">,
  now: number,
) {
  if (!a.started_at || !["in_progress", "paused"].includes(a.status))
    return a.active_seconds;
  const paused = a.pauses.reduce(
    (sum, p) => sum + (p.end ? Date.parse(p.end) : now) - Date.parse(p.start),
    0,
  );
  return Math.min(
    limit,
    Math.max(
      a.active_seconds,
      Math.floor((now - Date.parse(a.started_at) - paused) / 1000),
    ),
  );
}
