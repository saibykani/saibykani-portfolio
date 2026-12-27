import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import Num from "@/components/Num";
import data from "@/data/resumeData.json";
import PrintButton from "./PrintButton";
import s from "./resume.module.css";

export const metadata: Metadata = {
  title: "Résumé | Sai Krishna Bykani",
  description: "Résumé of Sai Krishna Bykani, automation, performance and AI test engineer in Hyderabad.",
};

const { personal, experience, projects, skills, education, achievements, certifications } = data;
const job = experience[0];
const NUMBERS: [string, string][] = [
  [job.kpis.testCases, "test cases"],
  [job.kpis.apisTested, "APIs tested"],
  [`~${job.kpis.regressionReduced}`, "steadier regression"],
  [job.kpis.peakLoad, "peak load tested"],
];
const WINS = ["Steadier regression", "Ready for peak", "Cleaner releases"];

export default function ResumePage() {
  return (
    <div className={s.page}>
      <nav className={s.toolbar} aria-label="Résumé actions">
        <Link href="/" className="btn ghost"><ArrowLeft aria-hidden /> Portfolio</Link>
        <span>
          <PrintButton />
          <a className="btn" href="/Sai_Krishna_Bykani_Resume.pdf" download><Download aria-hidden /> Download PDF</a>
        </span>
      </nav>

      <main>
        <article className={s.sheet}>
          <header className={s.head}>
            <div>
              <h1><span>Sai Krishna</span> <span>Bykani</span></h1>
              <p className={s.title}>Automation, Performance &amp; AI Test Engineer</p>
              <address className={s.contact}>
                <a href={`tel:${personal.phone.replace(/\s/g, "")}`}>{personal.phone}</a>
                <a href={`mailto:${personal.email}`}>{personal.email}</a>
                <a href={personal.linkedin}>linkedin.com/in/saibykani</a>
                <a href={personal.github}>github.com/saibykani</a>
                <span>{personal.location}</span>
              </address>
            </div>
            <Image src="/portrait.webp" alt="Sai Krishna Bykani" width={900} height={1125} priority sizes="22rem" className={s.photo} />
          </header>

          <div className={s.body}>
            <p className={s.summary}>
              Test engineer with three years in payments, covering interface and API automation, load testing and backend checks for UPI and card systems. I build frameworks in Java with Selenium, Cucumber and REST Assured, run distributed JMeter tests at two to three times peak, and hold AI certificates from IBM and Google.
            </p>
            <dl className={s.numbers}>
              {NUMBERS.map(([n, l]) => <div key={l}><dt>{l}</dt><dd><Num>{n}</Num></dd></div>)}
            </dl>

            <section>
              <h2>Experience</h2>
              <div className={s.role}>
                <h3>{job.role}</h3>
                <p>{job.company}<br />{job.duration}, Hyderabad</p>
              </div>
              <div className={s.areas}>
                {Object.entries(job.contributions).map(([area, items]) => (
                  <div key={area}><h4>{area.replace("&", "and")}</h4><ul>{(items as string[]).map((t) => <li key={t}>{t}</li>)}</ul></div>
                ))}
              </div>
            </section>
            <div className={s.pair}>
              <section>
                <h2>AI certifications</h2>
                {certifications.map((c) => <p key={c.id}><a href={c.url}><b>{c.name}</b></a><br />{c.issuer}, {c.issued}</p>)}
              </section>
              <section>
                <h2>Education</h2>
                <p><b>{education[0].degree}</b><br />{education[0].institution}<br />{education[0].duration}</p>
              </section>
            </div>
          </div>
        </article>

        <article className={s.sheet}>
          <div className={s.body}>
            <section>
              <h2>Projects</h2>
              <div className={s.projects}>
                {projects.map((p) => (
                  <div key={p.id}>
                    <h3>{p.title}</h3>
                    <p>{p.summary}</p>
                    <p className={s.metrics}>{Object.entries(p.metrics).map(([k, v]) => <span key={k}><b>{v}</b> {k.toLowerCase().replace("kyc", "KYC")}</span>)}</p>
                  </div>
                ))}
              </div>
            </section>
            <section>
              <h2>AI projects</h2>
              <dl className={s.skills}>
                <div><dt>Payment chatbot evals</dt><dd>Java and TestNG suite that asks an AI chatbot 24 payment questions, three times each, and checks for leaks, false claims and wrong amounts.</dd></div>
                <div><dt>Saige QA AI</dt><dd>AI helper for testers that writes test cases and drafts bug reports for Spira and Jira, with human approval before anything is sent. Demo at <span className={s.url}>touqa-ai.vercel.app</span>.</dd></div>
                <div><dt>SaigeAI</dt><dd>Job-search assistant that blocks any claim it can’t trace to the user’s verified profile. Live at <span className={s.url}>saige-ai.vercel.app</span>.</dd></div>
                <div><dt>Saige-Prep</dt><dd>Free learning site for testers with 268 lessons, mock tests and interview practice. Live at <span className={s.url}>saige-prep.vercel.app</span>.</dd></div>
              </dl>
            </section>
            <section>
              <h2>Skills</h2>
              <dl className={s.skills}>
                {skills.categories.map((c) => <div key={c.title}><dt>{c.title.replaceAll("&", "and")}</dt><dd>{c.skills.join(", ")}</dd></div>)}
              </dl>
            </section>
            <section>
              <h2>Achievements</h2>
              <dl className={s.skills}>
                {achievements.map((a, i) => <div key={a}><dt>{WINS[i]}</dt><dd>{a}</dd></div>)}
              </dl>
            </section>
          </div>
        </article>
      </main>
    </div>
  );
}
