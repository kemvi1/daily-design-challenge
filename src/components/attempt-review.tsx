import { BriefView } from "./brief-view";
import { Worksheet } from "@/app/today/worksheet";
import { stages, type Attempt } from "@/lib/session";
import type { CritiqueRow } from "@/lib/coach/actions";
import { ScorecardView } from "./coach/scorecard-view";
import styles from "@/app/today/today.module.css";

export type Review = Pick<
  Attempt,
  "local_date" | "brief" | "status" | "worksheet" | "artifacts"
> & {
  self_score?: number | null;
  critiques: Omit<CritiqueRow, "id">[];
};

export function AttemptReview({
  row,
  token,
  children,
}: {
  row: Review;
  token?: string;
  children?: React.ReactNode;
}) {
  const { brief: b } = row;
  const work = {
    worksheet: row.worksheet,
    artifacts: row.artifacts,
    self_score: row.self_score,
  };
  return (
    <article className={styles.today}>
      <p className="font-semibold text-teal-800">
        {row.local_date} · {b.theme}
        {b.theme !== b.day_theme ? " · Makeup" : ""} · Level {b.level} ·{" "}
        {row.status.replace("_", " ")}
      </p>
      <h1>{b.title}</h1>
      {children}
      <details>
        <summary>Brief</summary>
        <BriefView b={b} />
      </details>
      <h2>Worksheet</h2>
      {stages.map(([stage]) => (
        <details key={stage} open={stage === "Build"}>
          <summary>
            {stage}
            {stage === "Build" ? " · Attachments" : ""}
          </summary>
          <Worksheet row={work} stage={stage} locked token={token} />
        </details>
      ))}
      <h2>Critiques</h2>
      {!row.critiques.length && <p>No critiques yet.</p>}
      {row.critiques.map((c, i) => (
        <section key={i} className="grid gap-4">
          <h3>Rex · {c.created_at.slice(0, 10)}</h3>
          {c.scorecard && (
            <div
              className="overflow-x-auto [&_table]:min-w-[30rem] [&_td:nth-child(3)]:whitespace-nowrap dark:[&_td]:text-zinc-800 dark:[&_tr]:border-zinc-300"
              tabIndex={0}
              role="region"
              aria-label="Scorecard"
            >
              <ScorecardView scorecard={c.scorecard} />
            </div>
          )}
          <p className="whitespace-pre-wrap">{c.raw_text}</p>
        </section>
      ))}
    </article>
  );
}
