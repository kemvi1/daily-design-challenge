import Link from "next/link";
import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { workedDates, latestScore, duration, completed } from "@/lib/history";
import { Streak } from "@/components/streak";
import styles from "../today/today.module.css";

export default async function Gallery() {
  await io();
  const db = await createClient();
  const { data, error } = await db
    .from("attempts")
    .select(
      "id,local_date,status,artifacts,makeup_for,active_seconds,self_score,brief->>title,brief->>theme,brief->>day_theme,critiques(created_at,total)",
    )
    .order("local_date", { ascending: false });
  if (error) return <p role="alert">Couldn’t load gallery. Please reload.</p>;
  const dates = workedDates(data);
  return (
    <div className={styles.today}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1>Gallery</h1>
        <strong>{dates.length} of 30 done</strong>
      </div>
      <progress
        className="h-2 w-full accent-teal-800"
        aria-label="Sessions completed"
        value={dates.length}
        max={30}
      />
      <Streak dates={dates} />
      {!data.length && (
        <p>
          Your sessions will appear here.{" "}
          <Link href="/today">Open today’s challenge</Link>
        </p>
      )}
      <ol className="grid gap-3">
        {data.map((a) => (
          <li
            key={a.id}
            className="grid items-center gap-4 rounded-2xl border border-stone-300 bg-white p-5 sm:grid-cols-[1fr_auto]"
          >
            <div>
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <time>{a.local_date}</time>
                <span className="rounded-full bg-stone-100 px-3 py-1 capitalize">
                  {completed(a)
                    ? "completed"
                    : a.status === "closed"
                      ? "closed · no design attached"
                      : a.status.replace("_", " ")}
                </span>
                {a.makeup_for && <span>Make-up for {a.makeup_for}</span>}
              </div>
              <h2 className="my-2">
                {a.status === "missed" ? (
                  a.title
                ) : (
                  <Link prefetch={false} href={`/gallery/${a.id}`}>
                    {a.title}
                  </Link>
                )}
              </h2>
              <p>
                {a.theme}
                {!a.makeup_for && a.theme !== a.day_theme ? " · From the queue" : ""}
              </p>
            </div>
            <dl className="grid grid-cols-3 gap-4 text-sm tabular-nums">
              <div>
                <dt>Worked</dt>
                <dd className="font-semibold">{duration(a.active_seconds)}</dd>
              </div>
              <div>
                <dt>Self</dt>
                <dd className="font-semibold">
                  {a.self_score === null ? "—" : a.self_score + "/50"}
                </dd>
              </div>
              <div>
                <dt>Rex</dt>
                <dd className="font-semibold">{latestScore(a.critiques)}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ol>
    </div>
  );
}
