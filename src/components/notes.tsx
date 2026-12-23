import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { NoteList, NoteForm } from "./note-list";

export async function Notes({
  attemptId,
  compact = false,
}: {
  attemptId?: string;
  compact?: boolean;
}) {
  await io();
  const db = await createClient();
  let query = db
    .from("notes")
    .select("id,body,source,attempt_id,created_at")
    .order("created_at", { ascending: false })
    .order("id");
  if (attemptId) query = query.eq("attempt_id", attemptId);
  if (compact) query = query.limit(20);
  const { data, error } = await query;
  if (error) return <p role="alert">Couldn’t load notes. Please reload.</p>;
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <NoteForm attemptId={attemptId} />
      <NoteList notes={data} compact={compact} />
    </div>
  );
}
