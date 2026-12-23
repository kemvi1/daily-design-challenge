"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { workedDates, firstDay, type DayRow } from "@/lib/history";
import { localDate } from "@/lib/session";
import { monthGrid, dayStatus } from "@/lib/calendar";

export function useToday() {
  const [today, setToday] = useState("");
  useEffect(() => {
    const update = () => setToday(localDate());
    update();
    const timer = setInterval(update, 30000);
    return () => clearInterval(timer);
  }, []);
  return today;
}

export function Calendar({
  days,
  today,
  selected,
  onSelect,
}: {
  days: DayRow[];
  today: string;
  selected?: string;
  onSelect?: (date: string) => void;
}) {
  const [month, move] = useState((selected ?? today).slice(0, 7));
  const start = new Date(month + "-01T12:00:00");
  const [picked, pick] = useState<string>();
  const y = start.getFullYear(),
    m = start.getMonth();
  const done = new Set(workedDates(days));
  const first = firstDay(days);
  const pretty = (date: string) =>
    new Date(date + "T12:00:00").toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  return (
    <>
      <div className="flex items-center justify-between text-xl font-medium">
        <button
          className="size-10 hover:bg-zinc-100"
          aria-label="Previous month"
          onClick={() => move(localDate(new Date(y, m - 1, 1)).slice(0, 7))}
        >
          ←
        </button>
        <span aria-live="polite">
          {start.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </span>
        <button
          className="size-10 hover:bg-zinc-100"
          aria-label="Next month"
          onClick={() => move(localDate(new Date(y, m + 1, 1)).slice(0, 7))}
        >
          →
        </button>
      </div>
      <div className="mt-2 grid min-h-0 flex-1 grid-cols-7 grid-rows-7 place-items-center">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((day) => (
          <span className="text-sm font-medium" key={day}>
            {day}
          </span>
        ))}
        {monthGrid(y, m).map((day, i) => {
          if (!day) return <span key={i} />;
          const date = localDate(new Date(y, m, day));
          const status = dayStatus(date, today, done, first);
          const label =
            pretty(date) +
            (!onSelect && status === "missed"
              ? ", missed. Make up"
              : status
                ? ", " + status
                : "");
          const circle = `grid size-[clamp(1.75rem,4.2vh,2.25rem)] place-items-center rounded-full aria-[current=date]:ring-1 ${status === "done" ? "bg-green-200" : status === "missed" ? "bg-red-200" : ""}`;
          return (onSelect ? date <= today : status === "missed") ? (
            <button
              key={i}
              aria-label={label}
              aria-current={date === today ? "date" : undefined}
              aria-pressed={(selected ?? picked) === date}
              onClick={() => {
                if (onSelect) return onSelect(date);
                pick(picked === date ? undefined : date);
              }}
              className={
                circle +
                " hover:ring-2 hover:ring-zinc-500 aria-pressed:ring-2 aria-pressed:ring-black"
              }
            >
              {day}
            </button>
          ) : (
            <time
              key={i}
              dateTime={date}
              aria-current={date === today ? "date" : undefined}
              aria-label={label}
              className={circle}
            >
              {day}
            </time>
          );
        })}
      </div>
      {picked ? (
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm">
          <span>{pretty(picked)} was missed.</span>
          <MakeUp key={picked} day={picked} today={today} />
        </div>
      ) : (
        <div className="flex justify-center gap-6 text-sm">
          <span>
            <i className="inline-block size-3 rounded-full bg-green-200" /> Done
          </span>
          <span>
            <i className="inline-block size-3 rounded-full bg-red-200" /> Missed
            {!onSelect && " · tap to make up"}
          </span>
        </div>
      )}
    </>
  );
}

export function MakeUp({ day, today }: { day: string; today: string }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function makeUp(day: string) {
    setBusy(true);
    setNote("Starting your make-up…");
    const { error } = await createClient().rpc("start_makeup", {
      p_day: day,
      p_today: today,
    });
    if (error) {
      setBusy(false);
      setNote(
        /running session/i.test(error.message)
          ? "Finish or close the session that's running first."
          : /already completed/i.test(error.message)
            ? "That day is already completed."
            : "Couldn't start the make-up. Try again.",
      );
      return;
    }
    router.push("/today");
  }
  return (
    <>
      <button
        disabled={busy}
        onClick={() => makeUp(day)}
        className="rounded-full bg-black px-3 py-1 font-medium text-white disabled:opacity-50"
      >
        Make up this challenge
      </button>
      {note && <span role="status">{note}</span>}
    </>
  );
}
