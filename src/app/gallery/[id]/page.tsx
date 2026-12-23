import { Notes } from "@/components/notes";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import Link from "next/link";
import { duration, finished } from "@/lib/history";
import { createClient } from "@/lib/supabase/server";
import type { Pause } from "@/lib/session";
import { AttemptReview } from "@/components/attempt-review";
import { ShareLinks } from "./share-links";

export default async function Detail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await io();
  const { id } = await params;
  const db = await createClient();
  const { data: row, error } = await db
    .from("attempts")
    .select(
      "local_date,status,brief,worksheet,artifacts,self_score,active_seconds,pauses,critiques(created_at,scorecard,raw_text,total)",
    )
    .eq("id", id)
    .order("created_at", { referencedTable: "critiques" })
    .maybeSingle();
  if (error) return <p>Couldn’t load this session.</p>;
  if (!row || row.status === "missed") notFound();
  return (
    <AttemptReview row={row}>
      <div className="flex flex-wrap justify-between gap-3">
        <strong>{duration(row.active_seconds)} worked</strong>
        {finished(row.status) && <Link href={`/coach/${id}`}>Open coach</Link>}
      </div>
      <details>
        <summary>Pauses ({row.pauses.length})</summary>
        {(row.pauses as Pause[]).map((p) => (
          <p key={p.start}>
            {p.reason} · {p.start} – {p.end ?? "Ongoing"}
          </p>
        ))}
      </details>
      {finished(row.status) && <ShareLinks key={id} id={id} />}
      <section className="grid gap-3"><h2>Note to self</h2><Notes attemptId={id}/></section>
    </AttemptReview>
  );
}
