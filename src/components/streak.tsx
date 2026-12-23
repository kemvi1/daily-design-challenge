"use client";
import { useState, useEffect } from "react";
import { localDate } from "@/lib/session";
import { computeStreak } from "@/lib/streak";
import { workedDates } from "@/lib/history";
import { rex } from "@/lib/rex";
import { createClient } from "@/lib/supabase/client";

export function Streak({
  dates,
  refresh,
}: {
  dates?: string[];
  refresh?: string;
}) {
  const [worked, setWorked] = useState<string[]>();
  const [today, setToday] = useState<string>();
  useEffect(() => {
    let active = true;
    const update = () => setToday(localDate());
    update();
    const interval = setInterval(update, 30000);
    if (!dates)
      void createClient()
        .from("attempts")
        .select("local_date,status,artifacts,makeup_for")
        .eq("status", "closed")
        .then(({ data }) => {
          if (active && data) setWorked(workedDates(data));
        });
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [dates, refresh]);
  const days = dates ?? worked;
  if (!today || !days) return null;
  const count = computeStreak(days, today);
  return (
    <p
      className="rounded-xl bg-teal-100 px-4 py-3 font-semibold text-teal-950"
      role="status"
    >
      Rex · {count === 0 ? "0-day streak · " : ""}
      {rex.streak(count)}
    </p>
  );
}
