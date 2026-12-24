import { briefSections, type Block, type BriefV2 } from "@/lib/brief";
import { inline } from "./inline";

export function BriefHeading({ b, children }: { b: BriefV2; children: React.ReactNode }) {
  return (
    <div>
      <h1>{b.title}</h1>
      <p className="text-balance text-sm font-medium text-teal-900">
        {b.theme} · Level {b.level} · {children}
      </p>
    </div>
  );
}

function BriefBlock({ block }: { block: Block }) {
  if ("p" in block) return <p>{inline(block.p)}</p>;
  if ("quote" in block)
    return (
      <blockquote className="border-l-4 border-teal-700 bg-teal-50 px-4 py-3">
        {block.quote.map((line, i) => <p key={i}>{inline(line)}</p>)}
      </blockquote>
    );
  if ("list" in block)
    return (
      <ul className="list-disc pl-5 marker:text-teal-800">
        {block.list.map((item, i) => <li key={i}>{inline(item)}</li>)}
      </ul>
    );
  const { head, rows } = block.table;
  return (
    <div
      className="overflow-x-auto"
      role="region"
      aria-label={head.join(", ")}
      tabIndex={0}
    >
      <table className="w-full min-w-max text-left text-[13px] tabular-nums sm:text-sm [&_td]:p-2 sm:[&_td]:px-3 [&_th]:p-2 sm:[&_th]:p-3">
        <thead className="bg-teal-950 text-white">
          <tr>{head.map((cell, i) => <th scope="col" key={i}>{inline(cell)}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-teal-950/15 even:bg-stone-50">
              {row.map((cell, j) => <td key={j}>{inline(cell)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((block, i) => <BriefBlock block={block} key={i} />);
}

export function BriefV2View({ b }: { b: BriefV2 }) {
  return (
    <section className="grid min-w-0 grid-cols-1 gap-6">
      <p className="text-sm italic text-stone-600">{inline(b.practice_label)}</p>
      {briefSections.map(([key, heading]) => (
        <div className="grid grid-cols-1 gap-2" key={key}>
          <h2>{heading}</h2>
          <Blocks blocks={b[key]} />
        </div>
      ))}
      <p className="border-t border-teal-950/20 pt-5 text-lg font-bold">
        Assignment · {inline(b.assignment)}
      </p>
      <details>
        <summary>Sources (optional)</summary>
        <ul className="mt-2 space-y-2">
          {b.sources.map(({ label, url, note }, i) => (
            <li key={i}>
              <a
                href={/^https?:\/\//i.test(url) ? url : undefined}
                target="_blank"
                rel="noopener noreferrer"
              >
                {label}
              </a>
              {note && <p>{note}</p>}
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
