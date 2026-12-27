import data from "@/data/resumeData.json";
import { PROJECTS } from "@/lib/projects";
import s from "./Footer.module.css";

const { name, location, email, linkedin, github } = data.personal;

export default function Footer() {
  return (
    <footer className={s.footer}>
      <div className={`wrap ${s.grid}`}>
        <p className={s.name}>{name}<span>{location}</span></p>
        <nav aria-label="Case studies"><b>Case studies</b><a href="/work/ai-evals">Testing a payments chatbot</a>{PROJECTS.map((p) => <a key={p.id} href={`/work/${p.slug}`}>{p.title}</a>)}</nav>
        <nav aria-label="More pages"><b>More</b><a href="/#self-test">Test this page</a><a href="/resume">Résumé</a><a href="/#fit">Check my fit</a><a href="/#contact">Contact</a></nav>
        <nav aria-label="Profiles"><b>Elsewhere</b><a href={linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a href={github} target="_blank" rel="noreferrer">GitHub</a><a href={`mailto:${email}`}>Email</a></nav>
      </div>
      <div className={s.bar} aria-hidden />
    </footer>
  );
}
