"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { Calendar, MakeUp, useToday } from "@/components/calendar";
import { NoteForm, NoteList } from "@/components/note-list";
import { dayStatus } from "@/lib/calendar";
import { workedDates, firstDay } from "@/lib/history";
import { localDate } from "@/lib/session";
import { notebookDays, type Note, type Session } from "@/lib/notebook/days";
import { Similarity } from "./similarity";

function ViewSwitch({ similarity }: { similarity: boolean }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <div
      className="relative z-10 text-[clamp(18px,2.5vw,32px)]"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <button
        ref={toggle}
        aria-expanded={open}
        onClick={() => {
          toggle.current?.focus();
          setOpen(!open);
        }}
        className="flex items-center gap-[.14em] py-2"
      >
        {/* Measured from the wireframe: 46×23 at 32px text, 3px round-capped lines. */}
        <svg
          aria-hidden
          viewBox="0 0 46 23"
          className="h-[.72em] w-[1.44em] opacity-80"
        >
          {[1.5, 11.5, 21.5].map((y) => (
            <line
              key={y}
              x1={1.5}
              x2={44.5}
              y1={y}
              y2={y}
              stroke="currentColor"
              strokeWidth={3}
              strokeLinecap="round"
            />
          ))}
        </svg>
        {similarity ? "Similarity" : "Recent"}
      </button>
      {open && (
        <div className="absolute right-0 grid rounded-xl border border-zinc-300 bg-white p-2 text-xl shadow-md">
          {["Recent", "Similarity"].map((name, i) => (
            <Link
              key={name}
              href={i ? "/notebook?view=similarity" : "/notebook"}
              aria-current={similarity === Boolean(i) ? "page" : undefined}
              onClick={() => {
                setOpen(false);
                toggle.current?.focus();
              }}
              className="rounded-lg px-5 py-2 hover:bg-zinc-100 aria-[current=page]:underline"
            >
              {name}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function Notebook({
  sessions,
  notes,
}: {
  sessions: Session[];
  notes: Note[];
}) {
  const similarity = useSearchParams().get("view") === "similarity";
  const today = useToday();
  const [selected, select] = useState<string>();
  const { initial, projects, entries } = notebookDays(
    sessions,
    notes,
    today,
    localDate,
  );
  const dates = new Map(
    [...entries.values()].flat().map((n) => [n.id, n.date]),
  );
  const date = selected ?? initial;
  const project = projects.get(date);
  const items = entries.get(date) ?? [];
  const personal = items.filter((n) => n.source === "me");
  const rex = items.filter((n) => n.source === "rex");
  const missed =
    dayStatus(
      date,
      today,
      new Set(workedDates(sessions)),
      firstDay(sessions),
    ) === "missed";
  return (
    <>
      <div className="mt-8 mb-[4vh] flex flex-wrap items-center justify-between gap-2 md:mt-[2vh]">
        <h1 className="text-[clamp(36px,6.25vw,80px)] tracking-tight">
          Notebook
        </h1>
        <ViewSwitch similarity={similarity} />
      </div>
      {today &&
        (similarity ? (
          <Similarity
            notes={notes
              .filter((n) => n.source === "me")
              .map((n) => ({ ...n, date: dates.get(n.id) ?? "" }))}
          />
        ) : (
          <div className="grid items-start gap-9 md:grid-cols-[47%_47%] md:justify-between md:gap-0">
            <section
              aria-label="Calendar"
              className="flex h-[390px] flex-col rounded-xl border border-zinc-400 p-4 md:h-[clamp(390px,60vh,650px)] lg:p-6"
            >
              <Calendar
                today={today}
                days={sessions}
                selected={date}
                onSelect={select}
              />
            </section>
            <section
              key={date}
              className="min-w-0 wrap-anywhere text-[clamp(18px,1.5625vw,20px)] leading-normal"
            >
              <div aria-live="polite" className="leading-tight">
                <h2 className="text-[clamp(30px,3.75vw,48px)] tracking-tight">
                  {project?.title ?? "No session"}
                </h2>
                <time className="text-[clamp(22px,2.5vw,32px)]" dateTime={date}>
                  {new Date(date + "T12:00:00")
                    .toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })
                    .replace(",", "")}
                </time>
              </div>
              {missed && (
                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                  <MakeUp day={date} today={today} />
                </div>
              )}
              <h3 className="mt-7 text-[clamp(20px,1.875vw,24px)]">
                Personal notes:
              </h3>
              {personal.length ? (
                <NoteList notes={personal} compact={false} grouped />
              ) : (
                <p className="my-3">No personal notes</p>
              )}
              <div className="mt-4">
                <NoteForm
                  attemptId={project?.id}
                  pastDate={date < today ? date : undefined}
                />
              </div>
              <h3 className="mt-7 text-[clamp(20px,1.875vw,24px)]">
                Notes from Rex:
              </h3>
              {rex.length ? (
                rex.map((n) => (
                  <p key={n.id} className="mt-3 whitespace-pre-wrap">
                    {n.body}
                  </p>
                ))
              ) : (
                <p className="mt-3">No notes from Rex yet</p>
              )}
            </section>
          </div>
        ))}
    </>
  );
}
