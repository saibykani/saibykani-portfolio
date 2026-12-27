import { ArrowUpRight } from "lucide-react";
import Engraving from "@/components/Engraving";
import Heading from "@/components/Heading";
import Num from "@/components/Num";
import { PROJECTS } from "@/lib/projects";
import ProjectArt from "./ProjectArt";
import s from "./Work.module.css";

export default function Work() {
  return (
    <section className={`section on-light ${s.section}`} id="work">
      <Engraving plate={0} inks={["#8f1d40", "#c2571a"]} x="88%" y="12rem" size="clamp(22rem, 50vw, 48rem)" strength={0.55} />
      <div className="wrap">
        <Heading lines={["Four platforms,", "tested *end to end.*"]} />
        <div className={s.stack}>
          {PROJECTS.map((x, i) => (
            <article key={x.id} className={s.card} data-id={x.id} style={{ "--n": i, background: x.tone } as React.CSSProperties}>
              <div className={s.body}>
                <h3>{x.title}</h3>
                <p className={s.summary}>{x.summary}</p>
                <dl className={s.metrics}>
                  {x.metrics.map(([k, v]) => <div key={k}><dt>{k}</dt><dd data-count><Num>{v}</Num></dd></div>)}
                </dl>
                <a className="btn" href={`/work/${x.slug}`}>How I tested it<span className="sr">: {x.title}</span> <ArrowUpRight aria-hidden /></a>
              </div>
              <div className={s.art} data-live="off" style={{ viewTransitionName: `art-${x.id}` } as React.CSSProperties}><ProjectArt id={x.id} /></div>
            </article>
          ))}
        </div>
      </div>

    </section>
  );
}
