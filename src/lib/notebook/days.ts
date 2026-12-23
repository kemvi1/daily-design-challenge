import type { DayRow } from "../history";

export type Session = DayRow & { id: string; title: string; complete: boolean };
export type Note = {
  id: string;
  body: string;
  source: string;
  attempt_id: string | null;
  created_at: string;
};
export type DatedNote = Note & { date: string };

export function notebookDays(
  sessions: Session[],
  notes: Note[],
  today: string,
  localDate: (d: Date) => string,
) {
  const projects = new Map<string, Session>();
  const byId = new Map<string, string>();
  for (const session of sessions) {
    const date = session.makeup_for ?? session.local_date;
    byId.set(session.id, date);
    const current = projects.get(date);
    if (
      !current ||
      (session.makeup_for && session.complete) ||
      (!session.makeup_for && !current.complete)
    )
      projects.set(date, session);
  }
  const entries = new Map<string, DatedNote[]>();
  let latest = "";
  for (const note of notes) {
    const date = note.attempt_id
      ? byId.get(note.attempt_id)
      : note.source === "me"
        ? localDate(new Date(note.created_at))
        : undefined;
    if (!date || date > today) continue;
    if (date > latest) latest = date;
    if (!entries.has(date)) entries.set(date, []);
    entries.get(date)!.push({ ...note, date });
  }
  return { projects, entries, initial: latest || today };
}
