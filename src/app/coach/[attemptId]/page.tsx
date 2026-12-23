import { io } from "next/cache";
import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CoachPanel } from "@/components/coach/coach-panel";
import type { CritiqueRow } from "@/lib/coach/actions";

export const metadata: Metadata = { title: "Rex's critique · Daily Design Challenge" };

export default function CoachPage({ params }: { params: Promise<{ attemptId: string }> }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-6 p-6 sm:p-8">
      <Suspense fallback={<p className="text-zinc-500">Loading…</p>}>
        <Coach params={params} />
      </Suspense>
    </main>
  );
}

async function Coach({ params }: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await params;
  await io();
  const supabase = await createClient();
  const { data: attempt } = await supabase
    .from("attempts")
    .select("id, local_date, status, brief, critiques(id, raw_text, scorecard, total, created_at)")
    .eq("id", attemptId)
    .maybeSingle();
  if (!attempt) notFound();

  const brief = attempt.brief as Record<string, unknown>;
  const critiques = ((attempt.critiques ?? []) as CritiqueRow[]).sort((a, b) =>
    a.created_at.localeCompare(b.created_at),
  );
  const closed = attempt.status === "closed" || attempt.status === "archived";

  return (
    <>
      <header>
        <p className="text-sm text-zinc-500">
          {attempt.local_date as string} · {String(brief.theme ?? "")}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">{String(brief.title ?? "Session")}</h1>
      </header>
      {closed ? (
        <CoachPanel attemptId={attemptId} initialCritiques={critiques} />
      ) : (
        <p>Rex grades finished work. Close today&apos;s session first.</p>
      )}
    </>
  );
}
