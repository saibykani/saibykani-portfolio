import Image from "next/image";
import Engraving from "@/components/Engraving";
import Heading from "@/components/Heading";
import Num from "@/components/Num";
import data from "@/data/resumeData.json";
import s from "./Experience.module.css";

const job = data.experience[0];
const edu = data.education[0];
const NUMBERS: [string, string][] = [
  [job.kpis.testCases, "test cases"],
  [job.kpis.apisTested, "APIs tested"],
  [job.kpis.suites, "test suites"],
  [job.kpis.peakLoad, "peak load validated"],
];
const WINS = ["Steadier regression", "Ready for peak", "Cleaner releases"];

export default function Experience() {
  return (
    <section className={`section on-light ${s.section}`} id="experience">
      <Engraving plate={1} inks={["#0f3a55", "#1b6b78"]} x="88%" y="15rem" size="clamp(24rem, 56vw, 54rem)" strength={0.45} />
      <div className="wrap">
        <div className={s.top}>
          <div>
            <Heading lines={["Three years", "inside *payments.*"]} />
            <p className="lede" data-reveal>
              I joined {job.company.replace(" Private Limited", "")} in {job.duration.split(" – ")[0]} and I’m still there, testing gateways, acquiring, UPI and settlement in {data.personal.location.split(",")[0]}.
            </p>
            <dl className={s.numbers}>
              {NUMBERS.map(([n, l], i) => (
                <div key={l} data-reveal style={{ "--i": i } as React.CSSProperties}><dt>{l}</dt><dd data-count><Num>{n}</Num></dd></div>
              ))}
            </dl>
          </div>
          <div className={s.photo} data-reveal>
            <Image src="/portrait.webp" alt="Sai Krishna Bykani" width={900} height={1125} sizes="(max-width: 60rem) 90vw, 30rem" />
          </div>
        </div>

        <div className={s.job}>
          <div>
            <h3 className={s.h3}>What I do there</h3>
            <p>{job.role}<br />{job.duration}</p>
          </div>
          <div className={s.areas}>
            {Object.entries(job.contributions).map(([area, items], i) => (
              <details key={area} name="areas" open={i === 0}>
                <summary>{area.replace("&", "and")}</summary>
                <ul>{(items as string[]).map((t) => <li key={t}>{t}</li>)}</ul>
              </details>
            ))}
          </div>
        </div>

        <h3 className={s.h3}>Recognised for</h3>
        <ul className={s.wins}>
          {job.achievements.map((a, i) => (
            <li key={a} data-reveal style={{ "--i": i } as React.CSSProperties}><b>{WINS[i]}</b><p>{a}</p></li>
          ))}
        </ul>

        <h3 className={s.h3}>Toolkit</h3>
        <dl className={s.tools}>
          {data.skills.categories.map((c) => (
            <div key={c.title}><dt>{c.title.replaceAll("&", "and")}</dt><dd>{c.skills.map((k) => <span key={k}>{k}</span>)}</dd></div>
          ))}
        </dl>
        <p className={s.edu}><b>{edu.degree}</b> {edu.institution}, {edu.duration}</p>
      </div>
    </section>
  );
}
