"use client";
import Link from "next/link";
import { Calendar, useToday } from "@/components/calendar";
import { SiteHeader } from "@/components/site-header";
import { golos } from "./fonts";
import { computeStreak } from "@/lib/streak";
import { workedDates, type DayRow as Day } from "@/lib/history";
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
  const today = useToday();
  return (
    <main
      className={`${golos.className} min-h-screen bg-white text-black leading-tight md:flex md:h-dvh md:min-h-0 md:flex-col [&_button]:cursor-pointer [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2`}
    >
      <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-[5%] py-8 text-[clamp(18px,3.125vw,40px)] md:min-h-0 md:py-[3vh]">
        <SiteHeader home />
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
