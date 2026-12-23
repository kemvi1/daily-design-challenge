export function monthGrid(year: number, month: number) {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  return Array.from({ length: offset + days }, (_, i) =>
    i < offset ? null : i - offset + 1,
  );
}

/**
 * Green ("done") for a completed day, today included. Red ("missed") for any
 * earlier day since the first session that wasn't completed, including days
 * the site wasn't opened. No circle for today until done, or for the future.
 */
export function dayStatus(
  date: string,
  today: string,
  done: Set<string>,
  first: string | undefined,
) {
  if (date > today) return null;
  if (done.has(date)) return "done";
  return first && date >= first && date < today ? "missed" : null;
}
