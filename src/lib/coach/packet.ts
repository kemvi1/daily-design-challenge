import { blockLines, briefSections } from "../brief.ts";
import type { Attempt, LegacyBrief } from "../session";
import {
  directions,
  modes,
  practiceMode,
  questions,
  resultQuestion,
  revisedSuccess,
  usesV2,
} from "../worksheet.ts";

export type PacketAttempt = {
  local_date: string;
  session_number: number | null;
  status: string;
  brief: Attempt["brief"];
  worksheet: Attempt["worksheet"];
  artifacts: unknown;
  active_seconds: number;
  pauses: unknown;
  self_score: number | null;
};

export type PastResult = {
  session_number: number;
  title: string;
  /** Category subtotals A–E, when a critique was parsed. */
  subtotals: Record<string, number> | null;
  total: number | null;
};

export type PacketInput = {
  attempt: PacketAttempt;
  reviewerNotes: string | null;
  streak?: number;
  /** Earlier closed sessions, oldest first; used for the every-7 pattern. */
  history?: PastResult[];
};

const BRIEF_FIELDS: [keyof LegacyBrief, string][] = [
  ["user_moment", "User and moment"],
  ["deliverable", "Deliverable"],
  ["constraints", "Constraints"],
  ["success", "Success and failure"],
  ["test_task", "Test task"],
];

const words = (key: string) =>
  key.replace(/[_-]+/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase());

/** Renders saved worksheet data as indented "Label: value" lines, skipping blanks. */
export function renderValue(value: unknown, indent = ""): string[] {
  if (value === null || value === undefined) return [];
  if (typeof value === "string") {
    const t = value.trim();
    return t ? [t] : [];
  }
  if (typeof value === "number" || typeof value === "boolean") return [String(value)];
  if (Array.isArray(value)) {
    return value.flatMap((v, i) => {
      const inner = renderValue(v, indent + "  ");
      if (inner.length === 0) return [];
      return inner.length === 1 && !inner[0].includes("\n")
        ? [`${indent}- ${inner[0].trim()}`]
        : [`${indent}- (${i + 1})`, ...inner.map((l) => (l.startsWith(indent + "  ") ? l : indent + "  " + l))];
    });
  }
  if (typeof value === "object") {
    return Object.entries(value as Record<string, unknown>).flatMap(([k, v]) => {
      const inner = renderValue(v, indent + "  ");
      if (inner.length === 0) return [];
      if (inner.length === 1 && !Array.isArray(v) && typeof v !== "object") {
        return [`${indent}${words(k)}: ${inner[0].trim()}`];
      }
      return [`${indent}${words(k)}:`, ...inner.map((l) => (l.startsWith(indent + "  ") ? l : indent + "  " + l))];
    });
  }
  return [];
}

function artifactLines(artifacts: unknown): string[] {
  if (!Array.isArray(artifacts) || artifacts.length === 0) return ["(none saved)"];
  return artifacts.map((a) => {
    if (a && typeof a === "object") {
      const o = a as Record<string, unknown>;
      const label = String(o.label ?? o.name ?? o.path ?? "item");
      if (typeof o.url === "string" && o.url) return `- ${label}: ${o.url}`;
      return `- ${label}: uploaded file, attach it to this chat`;
    }
    return `- ${String(a)}`;
  });
}

function worksheetLines({ worksheet: w, artifacts }: PacketAttempt) {
  const lines: string[] = [];
  function answer(label: string, value?: string) {
    if (value?.trim()) lines.push(label, "  " + value.trim());
  }

  answer(questions.breakdown, w.breakdown);
  answer(questions.assumption, w.assumption);
  if (revisedSuccess(w)) {
    lines.push(
      questions.success,
      `  Original (before testing): ${w.success_before_test.trim() || "(blank)"}`,
      `  Revised: ${w.success?.trim() || "(blank)"}`,
    );
  } else {
    answer(questions.success, w.success);
  }
  answer("More assumptions or another explanation", w.frame_extra);

  if (w.direction_kind) lines.push(`Direction: ${directions[w.direction_kind as keyof typeof directions]}`);
  answer(directions.hmw, w.hmw);
  answer(directions.north_star, w.north_star);
  answer(questions.ideas, w.ideas);
  if (w.method) lines.push(`Method: ${w.method}`);
  answer("Method notes", w.method_notes);
  answer(questions.choice, w.choice);

  lines.push(questions.build, ...artifactLines(artifacts));
  answer("Description", w.build_note);
  answer(questions.test_task, w.test_task);
  if (w.evidence_type) lines.push(`Evidence type: ${w.evidence_type}`);
  answer(resultQuestion(w) ?? "Result", w.result);
  answer(questions.takeaway, w.takeaway);
  answer("Notes and sources", w.notes);
  return lines;
}

export function buildPacket({ attempt, reviewerNotes, streak, history = [] }: PacketInput): string {
  const b = attempt.brief;
  const minutes = Math.round(attempt.active_seconds / 60);
  const pauses = Array.isArray(attempt.pauses) ? attempt.pauses.length : 0;
  const out: string[] = [];

  out.push(
    `DDC PACKET · Session ${attempt.session_number ?? "?"} · ${attempt.local_date}`,
    b.format === 2
      ? `Theme: ${b.theme} · Day theme: ${b.day_theme} · Level: ${b.level}`
      : `Theme: ${b.theme ?? "?"}${b.day_theme && b.day_theme !== b.theme ? ` (made up on a ${b.day_theme} day)` : ""} · Level: ${b.level ?? "?"}`,
    `Status: ${attempt.status} · Time worked: ${minutes} min of 120 · Pauses: ${pauses}`,
  );
  if (streak) out.push(`Streak: ${streak} day${streak === 1 ? "" : "s"}`);

  out.push("", `BRIEF: ${b.title ?? "(untitled)"}`);
  if (b.format === 2) {
    const mode = practiceMode(attempt.worksheet);
    out.push(`Mode: ${modes[mode].label}`, b.practice_label);
    for (const [key, heading] of briefSections) {
      out.push(heading, ...b[key].flatMap(blockLines));
    }
    out.push(`Assignment: ${b.assignment}`);
    if (mode === "research" && b.research) {
      out.push(`Research question: ${b.research.question}`, `Expected evidence: ${b.research.evidence}`);
    }
  } else {
    for (const [key, label] of BRIEF_FIELDS) {
      const lines = renderValue(b[key], "  ");
      if (lines.length) out.push(`${label}:`, ...lines.map((l) => (l.startsWith("  ") ? l : "  " + l)));
    }
  }

  out.push("", "REVIEWER NOTES (calibration only; Kevin did not see these):", reviewerNotes?.trim() || "(none)");

  out.push("", "KEVIN'S WORK (saved worksheet):");
  if (usesV2(b, attempt.worksheet)) {
    out.push(...worksheetLines(attempt));
  } else {
    const work = renderValue(attempt.worksheet);
    out.push(...(work.length ? work : ["(nothing saved)"]));
    out.push("", "ARTIFACTS:", ...artifactLines(attempt.artifacts));
  }
  if (attempt.self_score !== null && attempt.self_score !== undefined) {
    out.push("", `Self-score: ${attempt.self_score}/50`);
  }

  const n = attempt.session_number ?? 0;
  if (n > 0 && n % 7 === 0 && history.length > 0) {
    out.push("", "PATTERN CHECK (every 7 sessions): earlier results");
    for (const h of history.slice(-7)) {
      const subs = h.subtotals
        ? Object.entries(h.subtotals).map(([k, v]) => `${k}${v}`).join(" ")
        : "no parsed scores";
      out.push(`- S${h.session_number} ${h.title}: ${h.total ?? "?"}/50 (${subs})`);
    }
  }

  out.push("", "Rex, give the critique in your reply format.");
  return out.join("\n");
}
