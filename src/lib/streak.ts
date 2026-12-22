/**
 * Streak = consecutive local dates with a worked session (closed or archived),
 * counting back from `today` (or from yesterday if today isn't done yet).
 * Pure function; dates are YYYY-MM-DD strings.
 */
export function computeStreak(workedDates: string[], today: string): number {
  const set = new Set(workedDates);
  const day = new Date(`${today}T00:00:00Z`);
  const key = () => day.toISOString().slice(0, 10);
  if (!set.has(key())) day.setUTCDate(day.getUTCDate() - 1);
  let n = 0;
  while (set.has(key())) {
    n += 1;
    day.setUTCDate(day.getUTCDate() - 1);
  }
  return n;
}
