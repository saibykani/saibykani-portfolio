import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import data from "@/data/resumeData.json";
import PrintButton from "./PrintButton";
import s from "./resume.module.css";

export const metadata: Metadata = {
  title: "Résumé | Sai Krishna Bykani",
  description: "Résumé of Sai Krishna Bykani, automation, performance and AI test engineer in Hyderabad.",
};

const { personal, experience, projects, skills, education, achievements, certifications } = data;
const job = experience[0];

export default function ResumePage() {
  return (
    <div className={s.page}>
      <nav className={s.toolbar} aria-label="Résumé actions">
        <Link href="/" className="btn ghost"><ArrowLeft aria-hidden /> Portfolio</Link>
        <span>
          <PrintButton />
          <a className="btn" href="/Sai_Krishna_Bykani_Resume.pdf" download><Download aria-hidden /> PDF</a>
        </span>
      </nav>
      <main className={s.sheet}>
        <header>
          <h1>{personal.name}</h1>
          <p className={s.title}>{personal.title}</p>
          <p className={s.contact}>
            <span>{personal.location}</span>
            <a href={`tel:${personal.phone.replace(/\s/g, "")}`}>{personal.phone}</a>
            <a href={`mailto:${personal.email}`}>{personal.email}</a>
            <a href={personal.linkedin}>linkedin.com/in/saibykani</a>
            <a href={personal.github}>github.com/saibykani</a>
          </p>
        </header>
        <section><h2>Summary</h2><p>{personal.summary}</p></section>
        <section>
          <h2>Experience</h2>
          <div>
            <h3>{job.role}</h3>
            <p>{job.company}, {job.duration}</p>
            {Object.entries(job.contributions).map(([area, items]) => (
              <div key={area}><h4>{area}</h4><ul>{(items as string[]).map((t) => <li key={t}>{t}</li>)}</ul></div>
            ))}
          </div>
        </section>
        <section>
          <h2>Projects</h2>
          <div>{projects.map((p) => <div key={p.id} className={s.item}><h3>{p.title}</h3><p>{p.summary}</p></div>)}</div>
        </section>
        <section>
          <h2>Skills</h2>
          <div>{skills.categories.map((c) => <p key={c.title} className={s.skill}><b>{c.title}:</b> {c.skills.join(", ")}</p>)}</div>
        </section>
        <section>
          <h2>Certifications</h2>
          <div>{certifications.map((c) => <p key={c.id} className={s.skill}><b><a href={c.url}>{c.name}</a></b>, {c.issuer}, {c.issued}</p>)}</div>
        </section>
        <section><h2>Achievements</h2><ul>{achievements.map((a) => <li key={a}>{a}</li>)}</ul></section>
        <section><h2>Education</h2><p><b>{education[0].degree}</b><br />{education[0].institution}, {education[0].duration}</p></section>
      </main>
    </div>
  );
}
