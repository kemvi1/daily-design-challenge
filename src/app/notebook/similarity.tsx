"use client";
import { useMemo, useState, useSyncExternalStore } from "react";
import type { DatedNote } from "@/lib/notebook/days";
import { cluster, layout } from "@/lib/notebook/similarity";

const phone = "(max-width: 767px)";
function subscribe(update: () => void) {
  const query = matchMedia(phone);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

export function Similarity({ notes }: { notes: DatedNote[] }) {
  const portrait = useSyncExternalStore(
    subscribe,
    () => matchMedia(phone).matches,
    () => false,
  );
  const [active, setActive] = useState<string>();
  const { groups, links } = useMemo(() => cluster(notes), [notes]);
  const chosen = groups.find((g) => g.notes[0].id === active);
  const { circles, viewBox } = useMemo(
    () =>
      layout(
        groups.map((g) => g.notes.length),
        portrait,
        links,
      ),
    [groups, portrait, links],
  );
  if (!notes.length)
    return (
      <p className="m-auto text-center text-xl">
        Write a personal note to start seeing what keeps coming up
      </p>
    );
  return (
    <div className="flex flex-1 flex-col gap-6 md:h-0 md:flex-row">
      <div className="relative min-h-[45svh] flex-1 md:min-h-0">
        <svg
          aria-label="Personal note groups"
          className="absolute size-full"
          viewBox={viewBox}
        >
          {links.map(([i, j]) => (
            <line
              key={i + "-" + j}
              x1={circles[i].x}
              y1={circles[i].y}
              x2={circles[j].x}
              y2={circles[j].y}
              stroke="#5dade2"
              strokeWidth={4}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {groups.map(({ label, notes }, i) => {
            const { x, y, r } = circles[i];
            const id = notes[0].id;
            const toggle = () => setActive(active === id ? undefined : id);
            const count =
              notes.length + " note" + (notes.length === 1 ? "" : "s");
            const lines = label.split(" ");
            const size = Math.min(
              20,
              r * 0.29,
              ...lines.map((word) => (r * 2.15) / word.length),
            );
            return (
              <g
                key={id}
                transform={`translate(${x} ${y})`}
                role="button"
                tabIndex={0}
                aria-label={label + ", " + count}
                aria-pressed={active === id}
                className="group cursor-pointer outline-none!"
                onClick={toggle}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggle();
                  }
                }}
              >
                {/* Pops out a little when chosen; no outline box. */}
                <g className="origin-center transition-transform duration-200 ease-out [transform-box:fill-box] group-hover:scale-[1.04] group-focus-visible:scale-[1.04] group-aria-pressed:scale-[1.12] group-aria-pressed:drop-shadow-[0_6px_10px_rgba(0,0,0,0.22)] motion-reduce:transition-none">
                  <circle r={r} fill="#d9d9d9" />
                  <text textAnchor="middle" fontSize={size} fontWeight={500}>
                    {lines.map((word, j) => (
                      <tspan
                        key={j}
                        x={0}
                        y={(j - lines.length / 2) * size * 1.1}
                      >
                        {word}
                      </tspan>
                    ))}
                    <tspan
                      x={0}
                      y={size * 1.45}
                      fontWeight={400}
                      fontSize={size * 0.82}
                    >
                      {count}
                    </tspan>
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>
      {chosen && (
        <aside
          aria-live="polite"
          className="min-h-0 overflow-y-auto border-zinc-300 p-2 wrap-anywhere md:w-1/3 md:border-l md:pl-6"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-2xl">{chosen.label}</h2>
            <button className="underline" onClick={() => setActive(undefined)}>
              Close
            </button>
          </div>
          {chosen.notes.map((n) => (
            <article key={n.id} className="mt-5">
              <time className="text-sm text-zinc-600">{n.date}</time>
              <p className="whitespace-pre-wrap text-lg leading-normal">
                {n.body}
              </p>
            </article>
          ))}
        </aside>
      )}
    </div>
  );
}
