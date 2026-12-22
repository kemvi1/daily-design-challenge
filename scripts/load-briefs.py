"""Builds SQL that upserts the private briefs into the challenges table.

Usage: python3 -I scripts/load-briefs.py private/briefs.json > private/briefs.sql
The input and output live in private/ (gitignored). Never commit them.
"""
import json
import sys

CLOSING = "What do you know so far, and what are you assuming?"
KEEP = ["level", "user_moment", "facts", "assumptions", "evidence",
        "constraints", "deliverable", "success", "test_task"]


def dollar(text: str) -> str:
    tag = "$b$"
    assert tag not in text
    return f"{tag}{text}{tag}"


briefs = json.load(open(sys.argv[1]))
counts = {}
rows = []
for b in briefs:
    counts[b["theme"]] = counts.get(b["theme"], 0) + 1
    brief = {k: b[k] for k in KEEP}
    brief["closing_question"] = CLOSING
    rows.append(
        f"({b['theme']}, {b['order']}, {dollar(b['title'])}, "
        f"{dollar(json.dumps(brief, ensure_ascii=False))}::jsonb, "
        f"{dollar(b['reviewer_notes'])})"
    )

print(
    "insert into public.challenges (theme, theme_order, title, brief, reviewer_notes) values\n"
    + ",\n".join(rows)
    + "\non conflict (theme, theme_order) do update set title = excluded.title,"
    " brief = excluded.brief, reviewer_notes = excluded.reviewer_notes;"
)
print(f"-- {len(briefs)} briefs; per theme: {dict(sorted(counts.items()))}", file=sys.stderr)
