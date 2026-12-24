import type { Brief, LegacyBrief } from "@/lib/session";
import { BriefV2View } from "./brief-v2";
import { rex } from "@/lib/rex";
import styles from "@/app/today/today.module.css";

export function BriefContent({ b }: { b: Brief }) {
  return b.format === 2 ? <BriefV2View b={b} /> : <BriefView b={b} />;
}

export function BriefView({ b }: { b: LegacyBrief }) {
  return (
    <section className="grid gap-5">
      <div>
        <h3>User and moment</h3>
        {b.user_moment}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {(["facts", "assumptions"] as const).map((k) => (
          <div key={k} className="rounded-xl bg-stone-100 p-4">
            <h3 className="capitalize">{k}</h3>
            <ul className="list-disc pl-5">
              {b[k].map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div>
        <h3>Evidence to inspect</h3>
        {b.evidence}
      </div>
      <div className={styles.rex}>
        <h3>Rex · Constraints</h3>
        {rex.constraints(b.constraints)}
      </div>
      <div>
        <h3>Deliverable</h3>
        {b.deliverable}
      </div>
      <div>
        <h3>Success and failure</h3>
        {b.success}
      </div>
      <div>
        <h3>Test task</h3>
        {b.test_task}
      </div>
      <h2>{b.closing_question}</h2>
    </section>
  );
}
