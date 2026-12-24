import { SiteHeader } from "@/components/site-header";
import { golos } from "../fonts";
import { io } from "next/cache";
import Today from "./today";
import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Today · Daily Design Challenge" };

export default function TodayPage() {
  return (
    <main className={`${golos.className} min-h-dvh bg-white text-black`}>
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
    <div className="mx-auto w-full max-w-[1600px] px-[5%] py-8 md:py-[3vh]">
      <SiteHeader />
      <div className="mx-auto mt-8 max-w-3xl pb-10 md:mt-12">
        <Today />
      </div>
    </div>
  );
}
