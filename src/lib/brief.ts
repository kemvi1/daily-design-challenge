type Inline = string;
export type Block =
  | { p: Inline }
  | { quote: Inline[] }
  | { list: Inline[] }
  | { table: { head: Inline[]; rows: Inline[][] } };

export type BriefV2 = {
  format: 2;
  title: string;
  theme: string;
  day_theme: string;
  level: string;
  practice_label: Inline;
  role_goal: Block[];
  today: Block[];
  team_assumption: Block[];
  can_change: Block[];
  assignment: Inline;
  sources: { label: string; url: string; note?: string }[];
  research?: { question: Inline; evidence: Inline };
};

export const briefSections = [
  ["role_goal", "Your role and goal"],
  ["today", "How it works today"],
  ["team_assumption", "What the team assumes"],
  ["can_change", "What you can change"],
] as const;

export function blockLines(block: Block): string[] {
  if ("p" in block) return [block.p];
  if ("list" in block) return block.list.map((s) => "- " + s);
  if ("quote" in block) return block.quote.map((s) => "> " + s);
  return [block.table.head, ...block.table.rows].map((row) => row.join(" | "));
}
