export function finished(status: string) {
  return status === "closed" || status === "archived";
}
export function workedDates(rows: { local_date: string; status: string }[]) {
  return rows.filter((r) => finished(r.status)).map((r) => r.local_date);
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
