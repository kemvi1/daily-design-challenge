"use client";

import { useState, useTransition } from "react";
import { getCoachPacket, saveCritique, type CritiqueRow } from "@/lib/coach/actions";
import { ScorecardView } from "./scorecard-view";

/**
 * Option A+ coach flow: copy a compact packet for Rex (claude.ai Project),
 * then paste his reply back. Mount it for a closed or archived attempt.
 */
export function CoachPanel({
  attemptId,
  initialCritiques,
}: {
  attemptId: string;
  initialCritiques: CritiqueRow[];
}) {
  const [critiques, setCritiques] = useState(initialCritiques);
  const [reply, setReply] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const latest = critiques.at(-1);

  function copyPacket() {
    setError(null);
    startTransition(async () => {
      const res = await getCoachPacket(attemptId);
      if (!res.ok) return setError(res.error);
      try {
        await navigator.clipboard.writeText(res.packet);
        setStatus("Copied! Open your Rex project, start a new chat, and paste.");
      } catch {
        setError("Couldn't copy automatically. Select the text below and copy it.");
        setReply(res.packet);
      }
    });
  }

  function save() {
    setError(null);
    startTransition(async () => {
      const res = await saveCritique(attemptId, reply);
      if (!res.ok) return setError(res.error);
      setCritiques((c) => [...c, res.critique]);
      setReply("");
      if (res.notesFailed) return setStatus("Critique saved, but Rex’s notes could not be added.");
      setStatus(
        res.critique.scorecard
          ? "Saved. Done for today. 🎉"
          : "Saved, but no SCORECARD block was found, so there are no scores to show. Ask Rex to resend it in his reply format.",
      );
    });
  }

  return (
    <section aria-labelledby="coach-heading" className="flex flex-col gap-4 rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
      <h2 id="coach-heading" className="text-xl font-semibold">Rex&apos;s critique</h2>

      {latest?.scorecard && <ScorecardView scorecard={latest.scorecard} />}
      {latest && (
        <details className="text-sm">
          <summary className="cursor-pointer font-medium">
            Full reply ({new Date(latest.created_at).toLocaleString()})
          </summary>
          <pre className="mt-2 whitespace-pre-wrap font-sans text-zinc-700 dark:text-zinc-300">{latest.raw_text}</pre>
        </details>
      )}
      {critiques.length > 1 && (
        <p className="text-sm text-zinc-500">
          {critiques.length - 1} earlier critique{critiques.length > 2 ? "s are" : " is"} kept on record.
        </p>
      )}

      <ol className="flex list-decimal flex-col gap-3 pl-5 text-sm">
        <li>
          <button
            type="button"
            onClick={copyPacket}
            disabled={pending}
            className="rounded-lg bg-black px-4 py-2 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
          >
            Copy for coach
          </button>
        </li>
        <li>Paste it into a <strong>new chat</strong> in your Rex project, and attach any files it lists.</li>
        <li className="flex flex-col gap-2">
          <label htmlFor="rex-reply">Paste Rex&apos;s whole reply here:</label>
          <textarea
            id="rex-reply"
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            rows={8}
            className="rounded-lg border border-zinc-300 p-2 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-900"
          />
          <button
            type="button"
            onClick={save}
            disabled={pending || reply.trim().length === 0}
            className="self-start rounded-lg border border-zinc-300 px-4 py-2 font-medium disabled:opacity-50 dark:border-zinc-700"
          >
            Save critique
          </button>
        </li>
      </ol>

      <p aria-live="polite" className="text-sm">
        {error ? <span className="text-red-600">{error}</span> : status}
      </p>
    </section>
  );
}
