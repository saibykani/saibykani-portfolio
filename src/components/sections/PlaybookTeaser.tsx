import { ArrowRight } from "lucide-react";
import Heading from "@/components/Heading";
import { AREAS, PLAYS } from "@/lib/playbook";
import s from "./PlaybookTeaser.module.css";

const PICKS = [4, 1, 13, 21, 16, 8];

export default function PlaybookTeaser() {
  return (
    <section className={`section ${s.section}`} id="playbook">
      <div className={`wrap ${s.head}`}>
        <Heading lines={["Steal my", "test ideas."]} />
        <div data-reveal>
          <p className="lede">{PLAYS.length} checks for UPI, cards, refunds, settlement, load and AI. Filter them, copy them, use them on Monday.</p>
          <a href="/playbook" className="btn dark">Open the playbook <ArrowRight aria-hidden /></a>
        </div>
      </div>
      <div className={s.rail} aria-hidden="true" data-live="off">
        <div className={s.track}>
          {[...PICKS, ...PICKS].map((n, i) => {
            const p = PLAYS[n];
            const a = AREAS.find((x) => x.id === p.area)!;
            return <div key={i} className={s.card} style={{ background: a.tone, color: a.ink ? "var(--ink)" : "var(--bone)" }}><b>{p.title}</b><span>{p.check}</span></div>;
          })}
        </div>
      </div>
    </section>
  );
}
