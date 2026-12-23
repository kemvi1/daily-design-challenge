export function monthGrid(year: number, month: number) {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  return Array.from({ length: offset + days }, (_, i) =>
    i < offset ? null : i - offset + 1,
  );
}

export function dayStatus(date: string, today: string, status?: string) {
  if (date >= today) return null;
  if (status === "closed" || status === "archived") return "done";
  return status === "missed" ? "missed" : null;
}
