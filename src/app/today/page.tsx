import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./actions";

export const metadata: Metadata = { title: "Today · Daily Design Challenge" };

export default function TodayPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-6 p-8">
      <h1 className="text-3xl font-semibold tracking-tight">Today</h1>
      <Suspense fallback={<p className="text-zinc-500">Loading…</p>}>
        <SignedInAs />
      </Suspense>
      <p className="text-zinc-500">Today&apos;s challenge will appear here.</p>
    </main>
  );
}

async function SignedInAs() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <span className="text-sm">Signed in as {String(data.claims.email ?? "")}</span>
      <form action={signOut}>
        <button type="submit" className="text-sm underline">
          Sign out
        </button>
      </form>
    </div>
  );
}
