const stop = new Set(
  "the and but for are was were with from this that these those what when where who how why which can could would should will have has had did does not into out about before after then than they their them there you your our its his her she him more most some any all too just very also need try want make use an to of in on at is it be as or if so do we me my by up am are".split(
    " ",
  ),
);
type Vector = Map<string, number>;
function add(v: Vector, key: string, value: number) {
  v.set(key, (v.get(key) ?? 0) + value);
}

function vectors(notes: { body: string }[]) {
  const frequency: Vector = new Map();
  const forms = new Map<string, Vector>();
  const rows = notes.map(({ body }) => {
    const counts: Vector = new Map();
    for (const word of body.toLowerCase().split(/[^\p{L}]+/u)) {
      if (word.length < 2 || stop.has(word)) continue;
      const stem = word.replace(
        /(?<=ch|sh|x|ss|z)es$|ing$|ed$|ly$|(?<!s)s$/,
        "",
      );
      const term = stem.length < 3 ? word : stem;
      add(counts, term, 1);
      if (!forms.has(term)) forms.set(term, new Map());
      add(forms.get(term)!, word, 1);
    }
    for (const term of counts.keys()) add(frequency, term, 1);
    return counts;
  });
  for (const row of rows) {
    let sum = 0;
    for (const [term, count] of row) {
      const weight =
        count * (1 + Math.log((1 + notes.length) / (1 + frequency.get(term)!)));
      row.set(term, weight);
      sum += weight * weight;
    }
    for (const [term, value] of row) row.set(term, value / Math.sqrt(sum));
  }
  return { rows, forms };
}
const ranked = (v: Vector) =>
  [...v].sort((a, b) => b[1] - a[1]).map(([term]) => term);
function cosine(a: Vector, b: Vector) {
  let score = 0;
  for (const [term, value] of a) score += value * (b.get(term) ?? 0);
  return score;
}

export function cluster<
  T extends { body: string; source: string; created_at: string; id: string },
>(input: T[]) {
  const notes = input
    .filter((n) => n.source === "me")
    .sort(
      (a, b) =>
        Date.parse(b.created_at) - Date.parse(a.created_at) ||
        a.id.localeCompare(b.id),
    );
  const { rows, forms } = vectors(notes);
  // Single-link clusters are connected components of the threshold graph.
  const parent = rows.map((_, i) => i);
  function root(i: number) {
    while (parent[i] !== i) i = parent[i];
    return i;
  }
  rows.forEach((row, i) => {
    for (let j = 0; j < i; j++)
      if (cosine(row, rows[j]) >= 0.2) parent[root(i)] = root(j);
  });
  const components = new Map<number, number[]>();
  rows.forEach((_, i) => {
    const key = root(i);
    if (!components.has(key)) components.set(key, []);
    components.get(key)!.push(i);
  });
  const groups = [...components.values()]
    .map((indices) => {
      const sum: Vector = new Map();
      for (const i of indices)
        for (const [term, w] of rows[i]) add(sum, term, w);
      const terms = ranked(sum)
        .slice(0, 2)
        .map((t) => ranked(forms.get(t)!)[0]);
      // A note with no telling words (e.g. "hi") is labelled by its own text.
      const label =
        terms.join(" ") ||
        notes[indices[0]].body
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .join(" ")
          .slice(0, 24) ||
        "Note";
      return {
        label: label[0].toUpperCase() + label.slice(1),
        notes: indices.map((i) => notes[i]),
        sum,
      };
    })
    .sort((a, b) => b.notes.length - a.notes.length);
  const links: [number, number][] = [];
  // The dot product of the sums includes every cross-group pair once.
  groups.forEach((a, i) => {
    for (let j = 0; j < i; j++) {
      const b = groups[j];
      if (cosine(a.sum, b.sum) / (a.notes.length * b.notes.length) > 0.05)
        links.push([j, i]);
    }
  });
  return { groups, links };
}

type Circle = { x: number; y: number; r: number };
export function layout(
  counts: number[],
  portrait: boolean,
  links: [number, number][] = [],
) {
  const circles: Circle[] = [];
  for (const count of counts) {
    const r = 58 * Math.sqrt(count);
    const neighbors = links
      .filter(([, end]) => end === circles.length)
      .map(([start]) => circles[start]);
    // Prefer short links among nearby positions that fit.
    let best: Circle | undefined;
    let score = Infinity;
    let remaining = neighbors.length ? 40 : 1;
    // Search an elliptical spiral, favouring the viewport's long axis.
    for (let step = 0; remaining > 0; step++) {
      const angle = step * 2.399963;
      const distance = 15 * Math.sqrt(step);
      const x = Math.cos(angle) * distance * (portrait ? 1 : 2);
      const y = Math.sin(angle) * distance * (portrait ? 1.6 : 1);
      if (circles.every((c) => Math.hypot(c.x - x, c.y - y) >= r + c.r + 36)) {
        const cost =
          distance +
          neighbors.reduce(
            (total, c) => total + Math.hypot(x - c.x, y - c.y),
            0,
          );
        if (cost < score) {
          best = { x, y, r };
          score = cost;
        }
        remaining--;
      }
    }
    circles.push(best!);
  }
  if (!circles.length) return { circles, viewBox: "0 0 1 1" };
  let left = Math.min(...circles.map((c) => c.x - c.r)) - 12;
  let top = Math.min(...circles.map((c) => c.y - c.r)) - 12;
  let width = Math.max(...circles.map((c) => c.x + c.r)) + 12 - left;
  let height = Math.max(...circles.map((c) => c.y + c.r)) + 12 - top;
  // Keep a minimum canvas so one or two bubbles don't blow up to fill it.
  const [minW, minH] = portrait ? [260, 380] : [520, 320];
  if (width < minW) [left, width] = [left - (minW - width) / 2, minW];
  if (height < minH) [top, height] = [top - (minH - height) / 2, minH];
  return { circles, viewBox: [left, top, width, height].join(" ") };
}
