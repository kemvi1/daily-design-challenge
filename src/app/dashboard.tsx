"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Golos_Text } from "next/font/google";
import { computeStreak } from "@/lib/streak";
import { workedDates } from "@/lib/history";
import { localDate } from "@/lib/session";
import { monthGrid, dayStatus } from "@/lib/calendar";
import { signOut } from "./today/actions";

const golos = Golos_Text({ subsets: ["latin"] });
type Day = { local_date: string; status: string };
const panel =
  "mt-3 flex h-[390px] flex-col rounded-xl border border-zinc-400 p-4 lg:p-6";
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
      className={`${golos.className} min-h-screen bg-white text-black leading-tight [&_button]:cursor-pointer [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2`}
    >
      <div className="mx-auto max-w-[1600px] px-[5%] py-8 text-[clamp(18px,3.125vw,40px)]">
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
        <h1 className="mt-12 text-[clamp(36px,6.25vw,80px)] leading-tight tracking-tight wrap-anywhere">
          Welcome back{name && " " + name}!
        </h1>
        <p className="min-h-[1.25em]" role="status">
          {today &&
            days &&
            `${computeStreak(workedDates(days), today)}x Streak`}
        </p>
        <div className="mt-12 grid gap-y-8 text-[clamp(26px,2.759375vw,35.32px)] md:grid-cols-[43%_43%] md:justify-between">
          <section>
            <h2>Task remaining:</h2>
            <div className={panel + " text-base"}>
              {!days ? (
                <p role="alert">Couldn’t load activity. Please reload.</p>
              ) : (
                today && <Calendar days={days} today={today} />
              )}
            </div>
          </section>
          <section className="min-w-0">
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
            " mx-auto mt-12 block w-fit text-[clamp(28px,3.125vw,40px)]"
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
  const current = new Date(today + "T12:00:00");
  const start = new Date(current.getFullYear(), current.getMonth() + offset, 1);
  const y = start.getFullYear(),
    m = start.getMonth();
  const statuses = new Map(days.map((d) => [d.local_date, d.status]));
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
      <div className="mt-3 grid flex-1 grid-cols-7 grid-rows-7 place-items-center">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((day) => (
          <span className="text-sm font-medium" key={day}>
            {day}
          </span>
        ))}
        {monthGrid(y, m).map((day, i) => {
          if (!day) return <span key={i} />;
          const date = localDate(new Date(y, m, day));
          const status = dayStatus(date, today, statuses.get(date));
          const label = new Date(y, m, day).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          });
          return (
            <time
              key={i}
              dateTime={date}
              aria-current={date === today ? "date" : undefined}
              aria-label={label + (status ? ", " + status : "")}
              className={`grid size-8 place-items-center rounded-full aria-[current=date]:ring-1 lg:size-9 ${status === "done" ? "bg-green-200" : status === "missed" ? "bg-red-200" : ""}`}
            >
              {day}
            </time>
          );
        })}
      </div>
      <div className="flex justify-center gap-6 text-sm">
        <span>
          <i className="inline-block size-3 rounded-full bg-green-200" /> Done
        </span>
        <span>
          <i className="inline-block size-3 rounded-full bg-red-200" /> Missed
        </span>
      </div>
    </>
  );
}
