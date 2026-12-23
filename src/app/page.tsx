import { Dashboard } from "./dashboard";
import { Notes } from "@/components/notes";
import { Suspense } from "react";
import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export default function Home() {
  return (
    <Suspense>
      <Landing />
    </Suspense>
  );
}
async function Landing() {
  await io();
  const db = await createClient();
  const { data } = await db.auth.getClaims();
  if (data?.claims) {
    const name = data.claims.user_metadata?.display_name;
    const { data: days } = await db
      .from("attempts")
      .select("local_date,status,artifacts,makeup_for");
    return (
      <Dashboard name={typeof name === "string" ? name.trim() : ""} days={days}>
        <Notes compact />
      </Dashboard>
    );
  }
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">
        Daily Design Challenge
      </h1>
      <p className="max-w-md text-zinc-600 dark:text-zinc-300">
        One design challenge a day. Two hours, max.
      </p>
      <Link
        href="/today"
        className="rounded-lg bg-black px-5 py-2 font-medium text-white dark:bg-white dark:text-black"
      >
        Start today&apos;s challenge
      </Link>
    </main>
  );
}
