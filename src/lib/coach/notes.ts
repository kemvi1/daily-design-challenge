// Stop at the next section of Rex's scorecard, retaining multiline advice.
const heading =
  /^(?:#{1,6}\s*)?(?:\d+[.)]\s*)?(Keep|Biggest risk|Trade[- ]off|One future test|Pattern|Close)(?:\s*[:–—-]\s*|$)/i;

export function extractNotes(text: string) {
  const notes: string[] = [];
  let label = "";
  let lines: string[] = [];
  function finish() {
    const body = lines.join("\n").trim();
    if (label && body)
      notes.push(
        Array.from(label + ": " + body)
          .slice(0, 4000)
          .join(""),
      );
  }
  for (const line of text.split(/\r?\n/)) {
    const clean = line.trim().replace(/\*\*|__/g, "");
    const match = clean.match(heading);
    if (!match) {
      if (label) lines.push(line);
      continue;
    }
    finish();
    const key = match[1].toLowerCase();
    label =
      key === "keep" ? "Keep" : key === "biggest risk" ? "Biggest risk" : "";
    lines = [clean.slice(match[0].length)];
  }
  finish();
  return notes;
}
