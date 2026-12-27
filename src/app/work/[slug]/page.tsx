import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import Num from "@/components/Num";
import Reveals from "@/components/Reveals";
import ProjectArt from "@/components/sections/ProjectArt";
import { PROJECTS } from "@/lib/projects";
import s from "./case.module.css";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => PROJECTS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = PROJECTS.find((x) => x.slug === slug);
  if (!p) return {};
  const title = `${p.title} | Sai Krishna Bykani`;
  return { title, description: p.summary, alternates: { canonical: `/work/${slug}` }, openGraph: { title, description: p.summary, url: `/work/${slug}`, images: ["/og.jpg"] } };
}

const v = (o: Record<string, string | number>) => o as React.CSSProperties;

export default async function CasePage({ params }: Props) {
  const { slug } = await params;
  const n = PROJECTS.findIndex((x) => x.slug === slug);
  if (n < 0) notFound();
  const p = PROJECTS[n];
  const next = PROJECTS[(n + 1) % PROJECTS.length];
  const c = p.study;
  const path = c.architecture?.nodes ?? c.modules;
  const layers = ([
    ["Interface", c.uiAutomation], ["API", c.apiAutomation], ["Database", c.dbValidation], ["Performance", c.performanceTesting], ["Pipeline", c.cicd],
  ] as [string, string | undefined][]).filter((x): x is [string, string] => !!x[1]);

  return (
    <>
      <a className="skip" href="#story">Skip to content</a>
      <Nav path="/#work" />
      <main className={s.page} style={v({ "--tone": p.tone })}>
        <header className={s.head}>
          <div className={`wrap ${s.headGrid}`}>
            <div className={s.intro}>
              <a href="/#work" className={s.back}><ArrowLeft size={18} aria-hidden /> All work</a>
              <h1>{p.title}</h1>
              <p className={s.overview}>{c.overview}</p>
              <p className={s.role}>{p.role}<br />{p.category}</p>
            </div>
            <div className={s.art} data-live="on" style={v({ viewTransitionName: `art-${p.id}` })}><ProjectArt id={p.id} /></div>
          </div>
          <dl className={`wrap ${s.metrics}`}>
            {p.metrics.map(([k, val]) => <div key={k}><dt>{k}</dt><dd data-count><Num>{val}</Num></dd></div>)}
          </dl>
        </header>

        <div className={s.story} id="story">
          <section className="wrap">
            <h2>What was at stake</h2>
            <p className={s.big} data-reveal>{c.businessProblem}</p>
          </section>

          <section className="wrap">
            <h2>{c.architecture ? "The path I tested" : "What I covered"}</h2>
            <ol className={s.path} data-ordered={c.architecture ? "" : undefined}>
              {path.map((x, i) => <li key={x} data-reveal style={v({ "--i": i % 6, "--h": i / path.length })}>{x}</li>)}
            </ol>
          </section>

          <section className={`wrap ${s.split}`}>
            <h2>My approach</h2>
            <div>
              <p className={s.mid} data-reveal>{c.testingStrategy}</p>
              <p>{c.framework}</p>
              <ul className={s.did}>{c.responsibilities.map((r, i) => <li key={r} data-reveal style={v({ "--i": i })}>{r}</li>)}</ul>
            </div>
          </section>

          {layers.length > 0 && (
            <section className="wrap">
              <h2>Layer by layer</h2>
              <div className={s.layers}>
                {layers.map(([k, t], i) => <article key={k} data-glow data-reveal style={v({ "--i": i % 3 })}><h3>{k}</h3><p>{t}</p></article>)}
              </div>
            </section>
          )}

          {c.challenges && c.challenges.some((x) => x.includes(":")) && (
            <section className={`wrap ${s.split}`}>
              <h2>The hard parts</h2>
              <div className={s.hard}>
                {c.challenges.map((x) => {
                  const [a, b] = x.split(/:(.+)/);
                  return <article key={x} data-reveal><h3>{a}</h3><p>{b?.trim()}</p></article>;
                })}
              </div>
            </section>
          )}
        </div>

        <section className={s.result}>
          <div className="wrap">
            <h2>The result</h2>
            <p data-reveal>{c.impact}</p>
            {c.testingMetrics && <ul>{c.testingMetrics.map((m) => <li key={m}>{m}</li>)}</ul>}
            {c.lessonsLearned && <p className={s.lesson}><b>What I took from it.</b> {c.lessonsLearned}</p>}
            <p className={s.tools}><b>Built with</b> {p.tools.join(", ")}</p>
          </div>
        </section>

        <a className={s.next} href={`/work/${next.slug}`} style={{ background: next.tone }}>
          <span className="wrap">
            <span>Next project<b>{next.title}</b></span>
            <ArrowRight aria-hidden />
          </span>
        </a>
      </main>
      <Footer />
      <Reveals />
    </>
  );
}
