import type { ReactNode } from "react";
import type { BriefV2 } from "@/lib/brief";
import type { Attempt, Stage } from "@/lib/session";
import {
  directions,
  featuredMethod,
  methods,
  questions,
  resultQuestion,
  results,
  revisedSuccess,
} from "@/lib/worksheet";
import { Blocks } from "@/components/brief-v2";
import { inline } from "@/components/inline";
import type { Controls } from "./use-session";
import styles from "./today.module.css";

type Props = {
  brief: BriefV2;
  row: Pick<Attempt, "worksheet" | "artifacts"> & Partial<Pick<Attempt, "session_number">>;
  stage: Stage;
  locked: boolean;
  controls?: Controls;
  attachments: ReactNode;
  score: ReactNode;
};

export function Choices<T extends string>({
  label, options, value, choose, disabled,
}: {
  label: string;
  options: Partial<Record<T, string>>;
  value: string;
  choose: (key: T) => void;
  disabled?: boolean;
}) {
  return (
    <div role="group" aria-label={label} className={styles.choices}>
      {(Object.keys(options) as T[]).map((key) => (
        <button
          type="button"
          key={key}
          disabled={disabled}
          aria-pressed={key === value}
          onClick={() => choose(key)}
        >
          {options[key]}
        </button>
      ))}
    </div>
  );
}

function Answer({ value }: { value?: string }) {
  return <span className="mt-1 block whitespace-pre-wrap font-normal">{value?.trim() ? value : "—"}</span>;
}

function Success({ w }: { w: Attempt["worksheet"] }) {
  const changed = revisedSuccess(w);
  return (
    <aside className={styles.reference}>
      <h3>Your definition of success (written before testing)</h3>
      {changed && <strong>Original</strong>}
      <Answer value={w.success_before_test} />
      {changed && (
        <>
          <strong>Revised</strong>
          <Answer value={w.success} />
        </>
      )}
    </aside>
  );
}

export function WorksheetV2({ stage, row, brief, locked, controls, attachments, score }: Props) {
  const w = row.worksheet;
  const update = (worksheet: Attempt["worksheet"]) => controls?.change({ worksheet });
  const direction = w.direction_kind === "north_star" || w.direction_kind === "skip"
    ? w.direction_kind : "hmw";
  const method = (w.method as keyof typeof methods) || featuredMethod(row.session_number ?? 0);
  const result = resultQuestion(w);

  function field(key: string, label: string, help?: string, placeholder?: string) {
    return (
      <label className="block" key={key}>
        <span className="text-lg leading-snug">{label}</span>
        {help && <span id={`${key}-help`} className="mt-1 block font-normal text-stone-600">{help}</span>}
        {locked ? (
          <Answer value={w[key]} />
        ) : (
          <textarea
            rows={3}
            value={w[key] ?? ""}
            placeholder={placeholder}
            aria-label={label}
            aria-describedby={help ? `${key}-help` : undefined}
            onChange={(e) => {
              const edit = { [key]: e.target.value };
              if (key === "method_notes") edit.method = method;
              if (key === "hmw" || key === "north_star") edit.direction_kind = direction;
              update(edit);
            }}
          />
        )}
      </label>
    );
  }

  function question(key: Exclude<keyof typeof questions, "build">, help?: string) {
    return field(key, questions[key], help);
  }

  return (
    <section aria-label={stage} className="grid min-w-0 grid-cols-1 gap-6">
      {stage === "Frame" && (
        <>
          {w.mode === "research" && brief.research && (
            <aside className={styles.reference}>
              <h3>Research question</h3>
              <p>{inline(brief.research.question)}</p>
              <h3>Expected evidence</h3>
              <p>{inline(brief.research.evidence)}</p>
            </aside>
          )}
          {question("breakdown", "Point to one detail that led you there.")}
          {question("assumption", "Choose one from the brief, challenge it, or add your own. Consider what would change if it were wrong.")}
          {question("success", "Define success in your own words before testing. A specific behavior or a meaningful number can work.")}
          {(!locked || w.frame_extra) && (
            <details open={locked || undefined}>
              <summary>More assumptions or another explanation</summary>
              {field("frame_extra", "Additional thoughts (optional)")}
            </details>
          )}
        </>
      )}
      {stage === "Ideate" && (
        <>
          <aside className={styles.reference}>
            <h3>Your definition of success</h3>
            <Answer value={w.success} />
            <h3>What you can change</h3>
            <Blocks blocks={brief.can_change} />
          </aside>
          {locked ? (
            <>
              {w.hmw && field("hmw", directions.hmw)}
              {w.north_star && field("north_star", directions.north_star)}
            </>
          ) : (
            <details>
              <summary>Set a direction</summary>
              <Choices label="Set a direction" options={directions} value={direction}
                choose={(direction_kind) => update({ direction_kind })} />
              {direction !== "skip" && field(direction, "Direction (optional)", undefined,
                direction === "hmw"
                  ? "How might we help [person] achieve [goal] when [obstacle]?"
                  : "I can [achieve my goal] without having to [deal with the obstacle].")}
            </details>
          )}
          {question("ideas", "Write a line, sketch each idea, or refer to sketches by number. Add a third idea if useful.")}
          {locked ? (
            (w.method || w.method_notes) && field("method_notes", method)
          ) : (
            <details>
              <summary>Try a method</summary>
              <Choices label="Try a method" options={methodLabels} value={method}
                choose={(method) => update({ method })} />
              <p className="mb-3">{methods[method]}</p>
              {field("method_notes", "Method notes (optional)")}
            </details>
          )}
          {question("choice", "Compare both ideas against the same goal and constraint.")}
          {!locked && (
            <details>
              <summary>Comparison hint</summary>
              <p>Desirability: would people benefit? · Feasibility: can the team deliver it? · Viability: can the organization sustain it?</p>
            </details>
          )}
        </>
      )}
      {stage === "Build" && (
        <>
          <div>
            <h2>{questions.build}</h2>
            <p className="mt-1 text-stone-600">A sketch, screenshot, file, link, or prototype reference. Focus on the smallest part needed to test the decision.</p>
          </div>
          {locked && !row.artifacts.length && <p>No attachments.</p>}
          {attachments}
          {(!locked || w.build_note) && field("build_note", "Description (optional)")}
        </>
      )}
      {stage === "Test" && (
        <>
          {question("test_task", "Describe the goal without revealing the steps or expected answer.")}
          <div>
            <h3>Evidence type</h3>
            {locked ? (
              <Answer value={w.evidence_type} />
            ) : (
              <Choices label="Evidence type" options={evidenceLabels} value={w.evidence_type}
                choose={(evidence_type) => update({ evidence_type })} />
            )}
          </div>
          <Success w={w} />
          {result && field("result", result, "Keep what you saw separate from what you expected. One test can reveal a problem; broader claims need more evidence.")}
        </>
      )}
      {stage === "Reflect" && (
        <>
          {question("takeaway")}
          {score}
        </>
      )}
      {!locked ? (
        <details>
          <summary>Add notes or a source</summary>
          {field("notes", "Session notes (optional)")}
        </details>
      ) : w.notes && (controls || stage === "Reflect") ? field("notes", "Notes and sources") : null}
    </section>
  );
}

const methodLabels = Object.fromEntries(Object.keys(methods).map((name) => [name, name]));
const evidenceLabels = Object.fromEntries(Object.keys(results).map((name) => [name, name]));
