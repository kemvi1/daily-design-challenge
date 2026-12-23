"use server";

import { extractNotes } from "./notes";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { buildPacket, type PastResult } from "./packet";
import { parseScorecard, type Scorecard } from "./parse";
import { computeStreak } from "@/lib/streak";
import { workedDates, type DayRow } from "@/lib/history";

export type CritiqueRow = {
  id: string;
  raw_text: string;
  scorecard: Scorecard | null;
  total: number | null;
  created_at: string;
};

/** Builds the "Copy for coach" text for one of the signed-in user's closed attempts. */
export async function getCoachPacket(
  attemptId: string,
): Promise<{ ok: true; packet: string } | { ok: false; error: string }> {
  const supabase = await createClient();

  const { data: attempt, error } = await supabase
    .from("attempts")
    .select("id, local_date, session_number, status, brief, worksheet, artifacts, active_seconds, pauses, self_score")
    .eq("id", attemptId)
    .maybeSingle();
  if (error || !attempt) return { ok: false, error: "Session not found." };
  if (attempt.status !== "closed" && attempt.status !== "archived") {
    return { ok: false, error: "Close the session first. Rex grades finished work." };
  }

  const { data: notes } = await supabase.rpc("get_reviewer_notes", { p_attempt: attemptId });

  const { data: past } = await supabase
    .from("attempts")
    .select("id, local_date, makeup_for, artifacts, session_number, brief, status, critiques(scorecard, total, created_at)")
    .in("status", ["closed", "archived"])
    .order("local_date", { ascending: true });

  const worked = workedDates((past ?? []) as DayRow[]);
  const streak = computeStreak(worked, attempt.local_date as string);

  const history: PastResult[] = (past ?? [])
    .filter((p) => p.session_number !== null && p.session_number < (attempt.session_number ?? 0))
    .map((p) => {
      const crits = ((p.critiques ?? []) as { scorecard: Scorecard | null; total: number | null; created_at: string }[])
        .sort((a, b) => a.created_at.localeCompare(b.created_at));
      const first = crits[0];
      return {
        session_number: p.session_number as number,
        title: String((p.brief as Record<string, unknown>)?.title ?? ""),
        subtotals: first?.scorecard
          ? Object.fromEntries(first.scorecard.categories.map((c) => [c.key, c.subtotal]))
          : null,
        total: first?.total ?? null,
      };
    });

  return {
    ok: true,
    packet: buildPacket({
      attempt: attempt as Parameters<typeof buildPacket>[0]["attempt"],
      reviewerNotes: (notes as string | null) ?? null,
      streak,
      history,
    }),
  };
}

/** Saves a pasted Rex reply. Critiques are insert-only; earlier ones stay visible. */
export async function saveCritique(
  attemptId: string,
  rawText: string,
): Promise<{ ok: true; notesFailed: boolean; critique: CritiqueRow } | { ok: false; error: string }> {
  const text = rawText.trim();
  if (text.length < 20) return { ok: false, error: "Paste Rex's whole reply." };
  if (text.length > 50_000) return { ok: false, error: "That reply is too long to save." };

  const scorecard = parseScorecard(text);
  const total = scorecard && !scorecard.partial ? scorecard.total : null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("critiques")
    .insert({ attempt_id: attemptId, raw_text: text, scorecard, total })
    .select("id, raw_text, scorecard, total, created_at")
    .single();
  if (error) return { ok: false, error: "Couldn't save. Is this session closed and yours?" };
  const notes = extractNotes(text).map(body => ({ body, attempt_id: attemptId, source: "rex" }));
  const notesFailed = notes.length > 0 && Boolean((await supabase.from("notes").insert(notes)).error);
  revalidatePath("/","layout");
  return { ok: true, notesFailed, critique: data as CritiqueRow };
}
