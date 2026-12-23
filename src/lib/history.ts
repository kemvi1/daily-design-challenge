export function finished(status: string) {
  return status === "closed" || status === "archived";
}
export type DayRow = {
  local_date: string;
  status: string;
  artifacts?: unknown;
  makeup_for?: string | null;
};
/** Completed = closed with at least one link or file attached (the design was turned in). */
export function completed(row: DayRow) {
  return (
    row.status === "closed" &&
    Array.isArray(row.artifacts) &&
    row.artifacts.length > 0
  );
}
/**
 * Dates that count for the streak, calendar and progress: a completed daily
 * session, or a completed make-up for that date. Unique, ascending.
 */
export function workedDates(rows: DayRow[]) {
  const days = rows
    .filter(completed)
    .map((r) => r.makeup_for ?? r.local_date);
  return [...new Set(days)].sort();
}
/** First daily date: days before it are never "missed". */
export function firstDay(rows: DayRow[]) {
  return rows
    .filter((r) => !r.makeup_for)
    .map((r) => r.local_date)
    .sort()[0];
}
export function latestScore(
  rows: { created_at: string; total: number | null }[],
) {
  if (!rows.length) return "—";
  const latest = rows.reduce((a, b) =>
    Date.parse(a.created_at) > Date.parse(b.created_at) ? a : b,
  );
  return latest.total === null ? "Partial" : latest.total + "/50";
}
export function duration(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
export function listedFile(
  path: string,
  attempt: { id: string; user_id: string; artifacts: unknown },
) {
  const prefix = attempt.user_id + "/" + attempt.id + "/";
  return (
    path.startsWith(prefix) &&
    /^[a-zA-Z0-9_-][a-zA-Z0-9._-]*$/.test(path.slice(prefix.length)) &&
    Array.isArray(attempt.artifacts) &&
    attempt.artifacts.some((a) => a?.path === path)
  );
}
