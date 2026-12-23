import { createElement } from "react";

// Only the two emphasis markers have meaning. React escapes every text node.
export function inline(text: string) {
  return text.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g).map((part, i) => {
    if (i % 2 === 0) return part;
    const bold = part.startsWith("**");
    return createElement(
      bold ? "strong" : "em",
      { key: i },
      bold ? part.slice(2, -2) : part.slice(1, -1),
    );
  });
}
