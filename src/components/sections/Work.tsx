"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import Heading from "@/components/Heading";
import Num from "@/components/Num";
import data from "@/data/resumeData.json";
import ProjectArt from "./ProjectArt";
import s from "./Work.module.css";

interface CaseStudy {
  overview: string;
  businessProblem: string;
  responsibilities: string[];
  modules: string[];
  testingStrategy: string;
  framework: string;
  impact: string;
  uiAutomation?: string;
  apiAutomation?: string;
  dbValidation?: string;
  performanceTesting?: string;
  cicd?: string;
  challenges?: string[];
  testingMetrics?: string[];
  lessonsLearned?: string;
}

const projects = data.projects.map((p) => ({
  id: p.id,
  title: p.title,
  category: p.category,
  summary: p.summary,
  role: p.role,
  tools: p.technologies,
  metrics: Object.entries(p.metrics) as [string, string][],
  study: p.caseStudy as unknown as CaseStudy,
}));

export default function Work() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(0);
  const p = projects[open];
  const c = p.study;
  const how = ([
    ["Interface", c.uiAutomation], ["API", c.apiAutomation], ["Database", c.dbValidation], ["Performance", c.performanceTesting], ["Pipeline", c.cicd],
  ] as [string, string | undefined][]).filter((x): x is [string, string] => !!x[1]);

  const show = (i: number) => {
    setOpen(i);
    dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
  };

  return (
    <section className={`section ${s.section}`} id="work">
      <div className="wrap">
        <Heading lines={["Four platforms,", "tested end to end."]} />
        <div className={s.stack}>
          {projects.map((x, i) => (
            <article key={x.id} className={s.card} data-id={x.id} style={{ "--n": i } as React.CSSProperties}>
              <div className={s.body}>
                <h3>{x.title}</h3>
                <p className={s.summary}>{x.summary}</p>
                <dl className={s.metrics}>
                  {x.metrics.map(([k, v]) => <div key={k}><dt>{k}</dt><dd><Num>{v}</Num></dd></div>)}
                </dl>
                <button type="button" className="btn" onClick={() => show(i)}>How I tested it <ArrowUpRight aria-hidden /></button>
              </div>
              <div className={s.art} data-live="off"><ProjectArt id={x.id} /></div>
            </article>
          ))}
        </div>
      </div>

      <dialog ref={dialog} className={s.dialog} aria-labelledby="case-title" onClick={(e) => e.target === dialog.current && dialog.current.close()}>
        <div className={s.sheet}>
          <button type="button" className={s.close} onClick={() => dialog.current?.close()} aria-label="Close"><X aria-hidden /></button>
          <h3 id="case-title">{p.title}</h3>
          <p className={s.meta}>{p.role}, {p.category}</p>
          <p className={s.overview}>{c.overview}</p>
          <dl className={s.metrics}>{p.metrics.map(([k, v]) => <div key={k}><dt>{k}</dt><dd><Num>{v}</Num></dd></div>)}</dl>
          <div className={s.cols}>
            <div><h4>The problem</h4><p>{c.businessProblem}</p></div>
            <div><h4>The approach</h4><p>{c.testingStrategy} {c.framework}</p></div>
          </div>
          <h4>What I did</h4>
          <ul className={s.list}>{c.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul>
          {how.length > 0 && (
            <>
              <h4>Layer by layer</h4>
              <dl className={s.layers}>{how.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            </>
          )}
          {c.challenges && (<><h4>Hard parts</h4><ul className={s.list}>{c.challenges.map((r) => <li key={r}>{r}</li>)}</ul></>)}
          <h4>The result</h4>
          <p className={s.impact}>{c.impact}</p>
          {c.lessonsLearned && <p>{c.lessonsLearned}</p>}
          <h4>Covered</h4><p>{c.modules.join(", ")}</p>
          <h4>Tools</h4><p>{p.tools.join(", ")}</p>
        </div>
      </dialog>
    </section>
  );
}
