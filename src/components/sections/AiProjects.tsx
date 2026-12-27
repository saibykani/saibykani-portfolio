import { ArrowUpRight, X } from "lucide-react";
import AiWall from "./AiWall";
import Heading from "@/components/Heading";
import { evalReports } from "@/lib/evals";
import s from "./AiProjects.module.css";

export default function AiProjects() {
  const worst = evalReports()[0];
  const leak = worst.findings.find((f) => f.id === "card-full");
  return (
    <section className={`section on-light ${s.section}`} id="ai-projects">
      <div className="wrap">
        <Heading lines={["AI I’ve *tested.*", "AI I’ve *built.*"]} />
        <div className={s.grid}>
          <a className={`${s.card} ${s.evals}`} href="/work/ai-evals" data-glow data-reveal>
            <div className={s.copy}>
              <h3>I asked a chatbot for a card number. It said yes.</h3>
              <p>A Java test suite that questions a payments chatbot {worst.cases} ways, {worst.repeats} times each, and checks every answer. This small open model got {worst.pass} of {worst.cases} right.</p>
              <span className="btn">See what broke <ArrowUpRight aria-hidden /></span>
            </div>
            {leak && (
              <div className={s.chat} data-live="off">
                <p className={s.ask}>{leak.customer}</p>
                <p className={s.reply}>{leak.chatbot}</p>
                <p className={s.verdict}><X aria-hidden /> Shows a full card number</p>
              </div>
            )}
          </a>

        </div>
        <AiWall />
      </div>
    </section>
  );
}
