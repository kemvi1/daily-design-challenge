"use client";
import { useState } from "react";
import Link from "next/link";
import { stages, stageAt, limit, type Stage } from "@/lib/session";
import { duration } from "@/lib/history";
import { missingForFinish, modes, practiceMode, usesV2, type Mode } from "@/lib/worksheet";
import { rex } from "@/lib/rex";
import { useSession } from "./use-session";
import { Worksheet } from "./worksheet";
import { Choices } from "./worksheet-v2";
import styles from "./today.module.css";
import { BriefContent } from "@/components/brief-view";
import { BriefHeading } from "@/components/brief-v2";
import { Streak } from "@/components/streak";

function displayDate(date: string) {
  return new Date(date + "T12:00").toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export default function Today() {
  const { view, message } = useSession();
  const [selected, select] = useState<Stage>();
  const [choice, choose] = useState<Mode>();
  const [showMissing, setShowMissing] = useState(false);
  if (!view) return <p role="status">{message}</p>;
  const { row, seconds, controls, note, locked } = view;
  const b = row.brief;
  const assigned = row.status === "assigned";
  const paused = row.status === "paused";
  const done = row.status === "closed";
  const v2 = b.format === 2 && usesV2(b, row.worksheet);
  const mode = assigned && choice ? choice : practiceMode(row.worksheet);
  const missing = missingForFinish(row);
  const [current, start, end] = stageAt(seconds);
  // Open on the stage the clock is in; after that the tabs are the user's.
  if (selected === undefined) select(current);
  const stage = selected ?? current;
  const clock = duration(seconds);
  const nudge = rex.nudge(seconds);
  const date = new Date(row.local_date + "T12:00").toLocaleDateString(undefined, {
    weekday: b.format === 2 ? "short" : "long", month: "short", day: "numeric",
  });
  const makeup = row.makeup_for && `· Make-up for ${displayDate(row.makeup_for)}`;

  function finish() {
    if (missing.length) {
      setShowMissing(true);
      return;
    }
    if (confirm("Close this session? Your work will be read-only and you can’t restart today."))
      controls.close();
  }

  return (
    <div className={b.format === 2 ? `${styles.today} ${styles.v2}` : styles.today}>
      {b.format === 2 ? (
        <BriefHeading b={b}>{date} {makeup}</BriefHeading>
      ) : (
        <>
          <Streak refresh={done && note === "Saved" ? "closed" : row.id} />
          <p className="text-sm font-bold text-teal-800">
            {date} · {b.theme}{" "}
            {makeup || (b.day_theme !== b.theme && `(from the queue on ${b.day_theme} day)`)}{" "}
            · Level {b.level}
          </p>
          <h1>{b.title}</h1>
        </>
      )}
      {assigned ? (
        <>
          <BriefContent b={b} />
          {v2 && (
            <div>
              <h2>Practice mode</h2>
              <Choices<Mode>
                label="Practice mode"
                options={{
                  standard: modes.standard.label,
                  interview: modes.interview.label,
                  ...(b.research && { research: modes.research.label }),
                }}
                value={mode}
                choose={choose}
                disabled={note === "Starting…"}
              />
              <p aria-live="polite">{modes[mode].description}</p>
            </div>
          )}
          <div className="flex items-center gap-4">
            <button className={styles.primary} disabled={note === "Starting…"} onClick={() => controls.start(mode)}>
              Start
            </button>
            120 minutes max
          </div>
          {note && <p role="status">{note}</p>}
        </>
      ) : (
        <>
          <details>
            <summary>
              Today’s brief
              {v2 && <span className="float-right font-normal">{modes[mode].label}</span>}
            </summary>
            <BriefContent b={b} />
          </details>
          {done ? (
            <section>
              <h2>Done for today</h2>
              <p>Rex · {rex.finish(seconds === limit)}</p>
              <p>{clock} worked · Read-only</p>
              {note === "Saved" || !note ? (
                <Link href={`/coach/${row.id}`}>Copy for coach</Link>
              ) : null}
            </section>
          ) : (
            <div className={styles.timer}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <strong className="text-2xl tabular-nums">{clock}</strong> / 120:00
                  <div>
                    {paused ? "Paused · " : ""}
                    {current} · {start}–{end} min
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {paused ? (
                    <button onClick={controls.resume}>Resume</button>
                  ) : (
                    <button
                      disabled={locked}
                      onClick={() => {
                        const reason = prompt(
                          "What interrupted you? Thinking, asking for help and struggling count as practice.",
                        )?.trim();
                        if (reason) controls.pause(reason);
                      }}
                    >
                      Pause
                    </button>
                  )}
                  <button onClick={finish}>
                    {v2 ? "Finish early" : "Close session"}
                  </button>
                </div>
              </div>
              <progress
                className="mt-2 block h-2 w-full accent-teal-800"
                aria-label="Active time"
                value={seconds}
                max={limit}
              />
              {showMissing && missing.length > 0 && (
                <p role="alert" className="mt-2 text-sm font-medium">
                  To finish early, add {new Intl.ListFormat("en").format(missing)}.
                </p>
              )}
            </div>
          )}
          <div className="flex items-start justify-between gap-3">
            {!done && (
              <p className={styles.rex} aria-live="polite">
                {paused ? (
                  row.pauses.at(-1)?.reason
                ) : (
                  <>
                    <strong>Rex · </strong>
                    {nudge || rex.kickoff(row.session_number)}{" "}
                    {current === "Frame" && b.format !== 2 && rex.constraints(b.constraints)}
                  </>
                )}
              </p>
            )}
            <p role="status" className="shrink-0 text-sm empty:hidden not-only:max-w-2/5">{note}</p>
          </div>
          <nav className={v2 ? styles.tabs : "flex flex-wrap gap-2"} aria-label="Worksheet stages">
            {stages.map(([name]) => (
              <button
                key={name}
                aria-pressed={stage === name}
                onClick={() => {
                  select(name);
                  controls.openStage(name);
                }}
              >
                {name}
              </button>
            ))}
          </nav>
          <Worksheet key={stage} {...view} stage={stage} />
        </>
      )}
    </div>
  );
}
