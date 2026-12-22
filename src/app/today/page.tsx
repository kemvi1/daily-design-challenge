import { Navigation } from "@/components/navigation";
import { io } from "next/cache";
import Today from "./today";
import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./actions";

export const metadata: Metadata = { title: "Today · Daily Design Challenge" };

export default function TodayPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-5 p-4 sm:p-8">
      <Suspense fallback={<p className="text-zinc-500">Loading…</p>}>
        <SignedInToday />
      </Suspense>
    </main>
  );
}

async function SignedInToday() {
  await io();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <Navigation />
        <form action={signOut}>
          <button type="submit" className="text-sm underline">
            Sign out
          </button>
        </form>
      </header>
      <Today />
    </>
  );
}
