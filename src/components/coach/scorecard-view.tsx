import type { Scorecard } from "@/lib/coach/parse";

const NAMES: Record<string, string> = {
  A: "Problem definition",
  B: "Creativity",
  C: "Usability and accessibility",
  D: "Feasibility",
  E: "Visual design and execution",
};

export function ScorecardView({ scorecard }: { scorecard: Scorecard }) {
  return (
    <div className="flex flex-col gap-3">
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">Rex&apos;s scorecard</caption>
        <thead>
          <tr className="border-b border-zinc-300 dark:border-zinc-700">
            <th scope="col" className="py-2 pr-3 font-medium">Category</th>
            <th scope="col" className="py-2 pr-3 font-medium">Checks</th>
            <th scope="col" className="py-2 pr-3 text-right font-medium">Score</th>
            <th scope="col" className="py-2 font-medium">Main reason</th>
          </tr>
        </thead>
        <tbody>
          {scorecard.categories.map((c) => (
            <tr key={c.key} className="border-b border-zinc-200 align-top dark:border-zinc-800">
              <th scope="row" className="py-2 pr-3 font-medium">
                {c.key}. {NAMES[c.key] ?? c.name}
              </th>
              <td className="py-2 pr-3 font-mono tabular-nums">
                {c.checks.map((v) => (v === "u" ? "?" : v)).join(" ")}
              </td>
              <td className="py-2 pr-3 text-right font-semibold tabular-nums">{c.subtotal}/10</td>
              <td className="py-2 text-zinc-600 dark:text-zinc-400">{c.reason}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={2} className="py-2 pr-3">
              Total{scorecard.partial ? " (partial: some checks couldn't be verified)" : ""}
            </th>
            <td className="py-2 pr-3 text-right text-lg font-semibold tabular-nums">
              {scorecard.total}/{scorecard.outOf}
            </td>
            <td />
          </tr>
        </tfoot>
      </table>
      {scorecard.warnings.length > 0 && (
        <div role="note" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">
          <p className="font-medium">Rex&apos;s math didn&apos;t add up. Scores above are recomputed from the checks:</p>
          <ul className="mt-1 list-disc pl-5">
            {scorecard.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
