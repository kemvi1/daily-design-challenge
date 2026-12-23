"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Golos_Text } from "next/font/google";
import { computeStreak } from "@/lib/streak";
import { workedDates, firstDay, type DayRow } from "@/lib/history";
import { localDate } from "@/lib/session";
import { monthGrid, dayStatus } from "@/lib/calendar";
import { signOut } from "./today/actions";

const golos = Golos_Text({ subsets: ["latin"] });
type Day = DayRow;
const panel =
  "mt-3 flex h-[390px] flex-col rounded-xl border border-zinc-400 p-4 md:h-auto md:min-h-[300px] md:flex-1 lg:p-6";
const action =
  "cursor-pointer hover:underline focus-visible:underline underline-offset-4";

export function Dashboard({
  name,
  days,
  children,
}: {
  name: string;
  days: Day[] | null;
  children: React.ReactNode;
}) {
  const [today, setToday] = useState("");
  useEffect(() => {
    const update = () => setToday(localDate());
    update();
    const timer = setInterval(update, 30000);
    return () => clearInterval(timer);
  }, []);
  return (
    <main
      className={`${golos.className} min-h-screen bg-white text-black leading-tight md:flex md:h-dvh md:min-h-0 md:flex-col [&_button]:cursor-pointer [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2`}
    >
      <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-[5%] py-8 text-[clamp(18px,3.125vw,40px)] md:min-h-0 md:py-[3vh]">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[clamp(16px,2.5vw,32px)]">
            Daily Design Challenge
          </span>
          <nav className="flex gap-[3vw]">
            <Link className={action} href="/gallery">
              Gallery
            </Link>
            <form action={signOut}>
              <button className={action}>Logout</button>
            </form>
          </nav>
        </header>
        <h1 className="mt-8 text-[clamp(36px,6.25vw,80px)] md:mt-[2vh] leading-tight tracking-tight wrap-anywhere">
          Welcome back{name && " " + name}!
        </h1>
        <p className="min-h-[1.25em]" role="status">
          {today &&
            days &&
            `${computeStreak(workedDates(days), today)}x Streak`}
        </p>
        <div className="mt-12 grid gap-y-8 text-[clamp(26px,2.759375vw,35.32px)] md:mt-[3vh] md:min-h-0 md:flex-1 md:grid-cols-[43%_43%] md:justify-between">
          <section className="flex min-h-0 flex-col">
            <h2>Task remaining:</h2>
            <div className={panel + " text-base"}>
              {!days ? (
                <p role="alert">Couldn’t load activity. Please reload.</p>
              ) : (
                today && <Calendar days={days} today={today} />
              )}
            </div>
          </section>
          <section className="flex min-h-0 min-w-0 flex-col">
            <h2>
              <Link className={action} href="/notebook">
                Notebook
              </Link>
            </h2>
            <div className={panel + " text-base leading-normal"}>
              {children}
              <Link
                className="mt-3 self-start text-sm underline"
                href="/notebook"
              >
                View all notes
              </Link>
            </div>
          </section>
        </div>
        <Link
          href="/today"
          className={
            action +
            " mx-auto mt-12 block w-fit text-[clamp(28px,3.125vw,40px)] md:mt-[3vh]"
          }
        >
          Start Challenge
        </Link>
      </div>
    </main>
  );
}

function Calendar({ days, today }: { days: Day[]; today: string }) {
  const [offset, move] = useState(0);
  const [picked, pick] = useState<string>();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const current = new Date(today + "T12:00:00");
  const start = new Date(current.getFullYear(), current.getMonth() + offset, 1);
  const y = start.getFullYear(),
    m = start.getMonth();
  const done = new Set(workedDates(days));
  const first = firstDay(days);
  const pretty = (date: string) =>
    new Date(date + "T12:00:00").toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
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
      <div className="flex items-center justify-between text-xl font-medium">
        <button
          className="size-10 hover:bg-zinc-100"
          aria-label="Previous month"
          onClick={() => move(offset - 1)}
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
          onClick={() => move(offset + 1)}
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
            pretty(date) + (status === "missed" ? ", missed. Make up" : status ? ", " + status : "");
          const circle = `grid size-[clamp(1.75rem,4.2vh,2.25rem)] place-items-center rounded-full aria-[current=date]:ring-1 ${status === "done" ? "bg-green-200" : status === "missed" ? "bg-red-200" : ""}`;
          return status === "missed" ? (
            <button
              key={i}
              aria-label={label}
              aria-pressed={picked === date}
              onClick={() => {
                pick(picked === date ? undefined : date);
                setNote("");
              }}
              className={circle + " hover:ring-2 hover:ring-red-400 aria-pressed:ring-2 aria-pressed:ring-black"}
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
          <button
            disabled={busy}
            onClick={() => makeUp(picked)}
            className="rounded-full bg-black px-3 py-1 font-medium text-white disabled:opacity-50"
          >
            Make up this challenge
          </button>
          {note && <span role="status">{note}</span>}
        </div>
      ) : (
        <div className="flex justify-center gap-6 text-sm">
          <span>
            <i className="inline-block size-3 rounded-full bg-green-200" /> Done
          </span>
          <span>
            <i className="inline-block size-3 rounded-full bg-red-200" /> Missed
            · tap to make up
          </span>
        </div>
      )}
    </>
  );
}
