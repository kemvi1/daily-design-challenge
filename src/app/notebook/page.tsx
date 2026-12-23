import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { completed } from "@/lib/history";
import { Notebook } from "./notebook";

export default async function Page() {
  await io();
  const db = await createClient();
  const [sessions, notes] = await Promise.all([
    db
      .from("attempts")
      .select("id,local_date,makeup_for,status,artifacts,brief->>title")
      .order("local_date", { ascending: false }),
    db
      .from("notes")
      .select("id,body,source,attempt_id,created_at")
      .order("created_at", { ascending: false })
      .order("id"),
  ]);
  if (sessions.error || notes.error)
    return <p role="alert">Couldn’t load notebook. Please reload.</p>;
  return (
    <Notebook
      sessions={sessions.data.map((row) => ({
        ...row,
        complete: completed(row),
      }))}
      notes={notes.data}
    />
  );
}
