"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Attempt, Artifact, Stage } from "@/lib/session";
import { usesV2 } from "@/lib/worksheet";
import { WorksheetV2 } from "./worksheet-v2";
import type { Controls } from "./use-session";
const questions = [
  "5 min · What went wrong, how often do I actually know it happens, what does it cost? What if nothing changes?",
  "5 min · Who struggles most? What just happened? What do they want? What else could explain their behavior?",
  "10 min · How do people manage today? Where does it work? What would make switching worthwhile?",
  "5 min · What did I observe firsthand vs infer? Which assumption would change everything if wrong?",
  "3 min · What limits apply? Who might be excluded? What am I deliberately leaving out?",
  "4 min · What behavior shows improvement? Current baseline? What counts as failure or a new problem?",
  "3 min · User, situation, obstacle and consequence in one sentence? Does the design question allow many answers?",
];
const templates = [
  "[Person] struggles to [task] when [situation] because [observed obstacle]. This leads to [consequence].",
  "How might we help [person] reach [goal] while respecting [constraint]?",
  "If I change [one thing], I expect [observable behavior]. I would reconsider if [contrary evidence].",
];
type Props =
  | {
      row: Pick<Attempt, "brief" | "worksheet" | "artifacts"> &
        Partial<Pick<Attempt, "self_score" | "session_number">>;
      locked: true;
      controls?: never;
      token?: string;
    }
  | {
      token?: never;
      row: Attempt;
      controls: Controls;
      locked: boolean;
    };
function Attachments({ row, controls, locked, token }: Props) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  async function upload(file: File) {
    if (locked) return;
    if (file.size > 25 * 1024 * 1024) {
      setStatus("Choose a file up to 25 MB.");
      return;
    }
    setBusy(true);
    setStatus("Uploading…");
    const path = [
      row.user_id,
      row.id,
      crypto.randomUUID() + "-" + file.name.replace(/[^a-zA-Z0-9._-]/g, "_"),
    ].join("/");
    const { error } = await createClient()
      .storage.from("work")
      .upload(path, file);
    setBusy(false);
    if (error) {
      setStatus("Upload failed. Please try again.");
      return;
    }
    controls.attach({ label: file.name, path });
    setStatus("");
  }
  async function download(item: Extract<Artifact, { path: string }>) {
    const { data, error } = await createClient()
      .storage.from("work")
      .download(item.path);
    if (error) {
      setStatus("Couldn’t download this file.");
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(data);
    a.download = item.label;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  return (
    <>
      {row.artifacts.map((item, i) => (
        <div
          key={i}
          className="flex flex-wrap items-center justify-between gap-2"
        >
          {"path" in item ? (
            token ? (
              <a
                href={`/s/${token}/file?path=${encodeURIComponent(item.path)}`}
                rel="noreferrer"
              >
                Download {item.label}
              </a>
            ) : (
              <button onClick={() => download(item)}>
                Download {item.label}
              </button>
            )
          ) : (
            <a
              href={/^https?:\/\//i.test(item.url) ? item.url : undefined}
              target="_blank"
              rel="noreferrer"
            >
              {item.label}
            </a>
          )}
          {!locked && (
            <button
              onClick={() =>
                controls.change({
                  artifacts: row.artifacts.filter((_, j) => i !== j),
                })
              }
            >
              Detach
            </button>
          )}
        </div>
      ))}
      {!locked && (
        <>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const fields = new FormData(e.currentTarget);
              controls.attach({
                label: String(fields.get("label")).trim(),
                url: String(fields.get("url")),
              });
              e.currentTarget.reset();
            }}
          >
            <label>
              Link label
              <input required pattern=".*\S.*" name="label" />
            </label>
            <label>
              URL
              <input
                required
                type="url"
                pattern="https?://.+"
                placeholder="https://"
                name="url"
              />
            </label>
            <button>Add link</button>
          </form>
          <label>
            Upload work (up to 25 MB)
            <input
              type="file"
              disabled={busy}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void upload(file);
                e.target.value = "";
              }}
            />
          </label>
        </>
      )}
      {status && <p role="status">{status}</p>}
    </>
  );
}
function SelfScore({ row, locked, controls }: Props) {
  if (row.self_score === undefined) return null;
  return (
            <label>
              Self-score out of 50 (optional)
              {locked ? (
                <span className="block">{row.self_score ?? "—"}</span>
              ) : (
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={row.self_score ?? ""}
                  onChange={(e) => {
                    if (e.target.validity.valid)
                      controls.change({
                        self_score:
                          e.target.value === "" ? null : e.target.valueAsNumber,
                      });
                  }}
                />
              )}
            </label>
  );
}
export function Worksheet(props: Props & { stage: Stage }) {
  const { row } = props;
  if (row.brief.format === 2 && usesV2(row.brief, row.worksheet)) {
    return (
      <WorksheetV2
        {...props}
        brief={row.brief}
        attachments={<Attachments {...props} />}
        score={<SelfScore {...props} />}
      />
    );
  }
  return <LegacyWorksheet {...props} />;
}

function LegacyWorksheet(props: Props & { stage: Stage }) {
  const { stage, row, controls, locked } = props;
  const w = row.worksheet;
  function field(label: string, key = label, options?: string[]) {
    const value = w[key] ?? "";
    const update = (v: string) =>
      controls?.change({ worksheet: { [key]: v } });
    return (
      <label key={key}>
        {label}
        {locked ? (
          <span className="block whitespace-pre-wrap font-normal">
            {value || "—"}
          </span>
        ) : options ? (
          <select value={value} onChange={(e) => update(e.target.value)}>
            <option value="">Choose…</option>
            {options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ) : (
          <textarea
            rows={2}
            value={value}
            onChange={(e) => update(e.target.value)}
          />
        )}
      </label>
    );
  }
  const fields = (labels: string[]) => labels.map((label) => field(label));
  const ratings = ["Low", "Medium", "High"];
  return (
    <section className="grid gap-5">
      {controls && <h2>{stage}</h2>}
      {!controls && stage === "Build" && !row.artifacts.length && (
        <p>No attachments.</p>
      )}
      {stage === "Frame" && (
        <>
          {controls && (
            <p>Before designing, give each question a sentence or two.</p>
          )}
          {questions.map((q) => field(q, q.split(" · ")[1]))}
          {controls && (
            <details>
              <summary>Optional sentence starters</summary>
              {templates.map((t) => (
                <p key={t} className="mt-3">
                  {t}
                </p>
              ))}
            </details>
          )}
          <h3>Define the problem</h3>
          {fields([
            "Problem statement",
            "Source",
            "Current approach",
            "Constraint",
            "Success measure",
          ])}
          {["Riskiest assumption", "Competing explanation"].map((name) => (
            <div className="grid grid-cols-2 gap-3" key={name}>
              <div className="col-span-2">{field(name)}</div>
              {field("Confidence", name + " confidence", ratings)}
              {field("Risk", name + " risk", ratings)}
            </div>
          ))}
        </>
      )}
      {stage === "Ideate" && (
        <>
          <p>
            Try three different directions. Include one that removes a step or
            reuses something.
          </p>
          {fields([
            "Direction 1",
            "Direction 2",
            "Direction 3",
            "Chosen direction and why",
            "Trade-off",
          ])}
        </>
      )}
      {stage === "Build" && <Attachments {...props} />}
      {stage === "Test" && (
        <>
          {field("Evidence type", "evidence_type", [
            "Participant",
            "Observation",
            "Self-review",
            "Untested",
          ])}
          {w.evidence_type === "Untested" ? (
            fields([
              "What wasn’t checked?",
              "Who should try it?",
              "Planned task",
              "What result would change your decision?",
            ])
          ) : (
            <>
              {w.evidence_type === "Self-review" &&
                fields(["Steps through the task", "One failure case"])}
              {w.evidence_type === "Observation" &&
                field("Observed action or fact, where and when")}
              {fields([
                "Task given",
                "Context (keep it anonymous)",
                "First action",
                "Hesitation",
                "Outcome",
                "Comparison",
              ])}
              {field("Hints given?", "hints", ["Yes", "No"])}
            </>
          )}
        </>
      )}
      {stage === "Reflect" && (
        <>
          {fields([
            "One lesson or open question",
            "One change worth considering later",
          ])}
          <SelfScore {...props} />
        </>
      )}
    </section>
  );
}
