"use client";
import { useState } from "react";
import Link from "next/link";
import { stages, stageAt, limit } from "@/lib/session";
import { rex } from "@/lib/rex";
import { useSession } from "./use-session";
import { Worksheet } from "./worksheet";
import styles from "./today.module.css";

import { BriefView } from "@/components/brief-view";
import { Streak } from "@/components/streak";
export default function Today() {
  const { view, message } = useSession();
  const [selected, select] = useState<string>();
  if (!view)
    return (
      <>
        <Streak />
        <p role="status">{message}</p>
      </>
    );
  const { row, seconds, controls, note, locked } = view;
  const b = row.brief;
  const assigned = row.status === "assigned";
  const paused = row.status === "paused";
  const done = row.status === "closed";
  const [current, start, end] = stageAt(seconds);
  // Open on the stage the clock is in; after that the tabs are the user's.
  if (selected === undefined) select(current);
  const stage = selected ?? current;
  const clock = [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  const nudge = rex.nudge(seconds);
  return (
    <div className={styles.today}>
      <Streak refresh={done && note === "Saved" ? "closed" : row.id} />
      <p className="text-sm font-bold text-teal-800">
        {new Date(row.local_date + "T12:00").toLocaleDateString(undefined, {
          weekday: "long",
          month: "short",
          day: "numeric",
        })}{" "}
        · {b.theme}{" "}
        {row.makeup_for
          ? `· Make-up for ${new Date(row.makeup_for + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric" })}`
          : b.day_theme !== b.theme && `(from the queue on ${b.day_theme} day)`}{" "}
        · Level{" "}
        {b.level}
      </p>
      <h1>{b.title}</h1>
      {assigned ? (
        <>
          <BriefView b={b} />
          <div className="flex items-center gap-4">
            <button className={styles.primary} onClick={controls.start}>
              Start
            </button>
            120 minutes max
          </div>
          <p role="status">{note}</p>
        </>
      ) : (
        <>
          <details>
            <summary>Today’s brief</summary>
            <BriefView b={b} />
          </details>
          {done ? (
            <section>
              <h2>Done for today</h2>
              <p>Rex · {rex.finish(seconds === limit)}</p>
              <p>{clock} worked · Read-only</p>
              {/* Part 4 — Copy for coach */}
              {note === "Saved" || !note ? (
                <Link href={`/coach/${row.id}`}>Copy for coach</Link>
              ) : null}
            </section>
          ) : (
            <div className={styles.timer}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <strong className="font-mono text-2xl">{clock}</strong> /
                  120:00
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
                  <button
                    onClick={() => {
                      if (
                        confirm(
                          "Close this session? Your work will be read-only and you can’t restart today.",
                        )
                      )
                        controls.close();
                    }}
                  >
                    Close session
                  </button>
                </div>
              </div>
              <progress
                className="mt-2 block h-2 w-full accent-teal-800"
                aria-label="Active time"
                value={seconds}
                max={limit}
              />
            </div>
          )}
          <p role="status" className="text-sm">
            {note}
          </p>
          {!done && (
            <p className={styles.rex} aria-live="polite">
              {paused ? (
                row.pauses.at(-1)?.reason
              ) : (
                <>
                  <strong>Rex · </strong>
                  {nudge || rex.kickoff(row.session_number)}{" "}
                  {current === "Frame" && rex.constraints(b.constraints)}
                </>
              )}
            </p>
          )}
          <nav className="flex flex-wrap gap-2" aria-label="Worksheet stages">
            {stages.map(([name]) => (
              <button
                key={name}
                aria-pressed={stage === name}
                onClick={() => {
                  select(name);
                  if (!locked) controls.save();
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
