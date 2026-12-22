/**
 * Parses the SCORECARD block in a Rex critique (format defined in
 * docs/coach/rex-project-instructions.md). Pure: no imports, so it can be
 * tested with `node --test`.
 */

export type CheckScore = 0 | 1 | 2 | "u";

export type CategoryScore = {
  key: "A" | "B" | "C" | "D" | "E";
  name: string;
  checks: CheckScore[];
  subtotal: number;
  reason: string;
};

export type Scorecard = {
  categories: CategoryScore[];
  /** Sum of inspectable checks. */
  total: number;
  /** Points available among inspectable checks (50 when nothing is unverified). */
  outOf: number;
  partial: boolean;
  /** Problems found while parsing; empty when the block is consistent. */
  warnings: string[];
};

const LINE =
  /^\s*\**\s*([A-E])\b[^:\n]*?([A-Za-z][^:\n]*)?:\s*([0-2uU](?:\s*,\s*[0-2uU]){4})\s*=\s*(\d+)\s*(?:\|\s*(.*))?$/;

export function parseScorecard(text: string): Scorecard | null {
  const start = text.search(/^\s*`*\s*SCORECARD\b/m);
  if (start === -1) return null;
  const lines = text.slice(start).split("\n").slice(1, 12);

  const categories: CategoryScore[] = [];
  const warnings: string[] = [];
  let statedTotal: number | null = null;

  for (const raw of lines) {
    const line = raw.replace(/`/g, "");
    const m = LINE.exec(line);
    if (m) {
      const checks = m[3].split(",").map((s) => {
        const v = s.trim().toLowerCase();
        return (v === "u" ? "u" : Number(v)) as CheckScore;
      });
      const sum = checks.reduce<number>((a, c) => a + (c === "u" ? 0 : c), 0);
      const stated = Number(m[4]);
      if (stated !== sum) {
        warnings.push(`${m[1]}: checks add to ${sum}, but the subtotal says ${stated}`);
      }
      categories.push({
        key: m[1] as CategoryScore["key"],
        name: (m[2] ?? "").trim(),
        checks,
        subtotal: sum,
        reason: (m[5] ?? "").trim(),
      });
      continue;
    }
    const t = /TOTAL:\s*(?:partial\s*)?(\d+)\s*\/\s*(\d+)/i.exec(line);
    if (t) {
      statedTotal = Number(t[1]);
      break;
    }
  }

  if (categories.length === 0) return null;

  const seen = new Set(categories.map((c) => c.key));
  for (const k of ["A", "B", "C", "D", "E"]) {
    if (!seen.has(k as CategoryScore["key"])) warnings.push(`Category ${k} is missing`);
  }
  if (seen.size !== categories.length) warnings.push("A category appears twice");

  const total = categories.reduce((a, c) => a + c.subtotal, 0);
  const unverified = categories.flatMap((c) => c.checks).filter((c) => c === "u").length;
  const outOf = categories.length * 10 - unverified * 2;
  if (statedTotal !== null && statedTotal !== total) {
    warnings.push(`Categories add to ${total}, but TOTAL says ${statedTotal}`);
  }

  return {
    categories,
    total,
    outOf,
    partial: unverified > 0 || categories.length < 5,
    warnings,
  };
}
