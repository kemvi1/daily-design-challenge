import { stages, type Attempt, type Stage } from "./session.ts";

export const modes = {
  standard: {
    label: "Standard",
    description: "Work from the brief's evidence.",
  },
  interview: {
    label: "Interview practice",
    description: "Ask Rex clarifying questions. If something isn't in the brief, state an assumption and how you'd check it.",
  },
  research: {
    label: "Research practice",
    description: "Gather your own evidence for the research question, inside the 2 hours.",
  },
} as const;
export type Mode = keyof typeof modes;

export function practiceMode(w: Attempt["worksheet"]): Mode {
  return w.mode === "interview" || w.mode === "research" ? w.mode : "standard";
}

export const questions = {
  breakdown: "Where does the task break down?",
  assumption: "Which assumption matters most to your decision?",
  success: "What would you observe if this worked better than it does today?",
  ideas: "What are two different ways you could help?",
  choice: "Which idea would you test first, why, and what would you give up?",
  build: "Share what someone can try.",
  test_task: "What task are you testing?",
  takeaway: "What is one thing you would keep or change, and why?",
};

export const results = {
  "Participant test": "What did the person do, and how did it compare with your definition of success?",
  "Self-review": "What could you check yourself, and what still needs another person?",
  "Still untested": "What would you test next, and what result would change your mind?",
};

export const directions = {
  hmw: "How might we…?",
  north_star: "North Star vision",
  skip: "Skip",
};

export const methods = {
  "Crazy 8s": "Sketch eight rough ideas in eight minutes, one per box. Pick two to compare.",
  "Analogous inspiration": "Find another setting where someone faces a similar decision. Borrow a useful principle and adapt it to this situation.",
  "Worst possible idea": "Imagine two ways to make the task frustrating. Reverse each one to find a possible improvement.",
  Storyboarding: "Sketch the moments before, during, and after the interaction. Change one step and draw a second path.",
};

export function featuredMethod(session: number) {
  const names = Object.keys(methods) as (keyof typeof methods)[];
  return names[session % names.length];
}

export function resultQuestion(w: Attempt["worksheet"]) {
  if (Object.hasOwn(results, w.evidence_type))
    return results[w.evidence_type as keyof typeof results];
}

// Legacy fields use the full prompt as their key, except for hints and
// evidence_type. Self-review on its own predates v2's required mode.
export function usesV2(brief: Attempt["brief"], w: Attempt["worksheet"]) {
  if (brief.format !== 2) return false;
  const keys = Object.keys(w);
  if (keys.some((key) => key === "hints" || /[A-Z ]/.test(key))) return false;
  if (!("evidence_type" in w)) return true;
  if (w.evidence_type === "Self-review" && keys.length === 1) return false;
  return Boolean(resultQuestion(w));
}

const testStart = stages[3][1] * 60;
export function snapshotSuccess(
  w: Attempt["worksheet"],
  seconds: number,
  tab?: Stage,
) {
  if ("success_before_test" in w || (tab !== "Test" && seconds < testStart))
    return w;
  return { ...w, success_before_test: w.success ?? "" };
}

export function revisedSuccess(w: Attempt["worksheet"]) {
  return "success_before_test" in w && w.success_before_test !== (w.success ?? "");
}

export function missingForFinish(row: Pick<Attempt, "brief" | "worksheet" | "artifacts">) {
  if (!usesV2(row.brief, row.worksheet)) return [];
  const missing = [];
  if (!row.artifacts.length) missing.push("a link or file in Build");
  if (!row.worksheet.result?.trim()) missing.push("a result in Test");
  if (!row.worksheet.takeaway?.trim()) missing.push("a takeaway in Reflect");
  return missing;
}
