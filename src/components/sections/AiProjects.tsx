import Image from "next/image";
import { ArrowUpRight, Check, X } from "lucide-react";
import Heading from "@/components/Heading";
import { evalReports } from "@/lib/evals";
import s from "./AiProjects.module.css";

export default function AiProjects() {
  const worst = evalReports()[0];
  const leak = worst.findings.find((f) => f.id === "card-full");
  return (
    <section className={`section ${s.section}`} id="ai-projects">
      <div className="wrap">
        <Heading lines={["AI I’ve tested.", "AI I’ve built."]} />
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

          <article className={`${s.card} ${s.touqa}`} data-glow data-reveal>
            <div className={s.flow} data-live="off" aria-hidden="true">
              <span>Notes</span><i /><span>AI draft</span><i /><b><Check /></b><i /><span>Jira</span>
            </div>
            <h3>TouQA AI</h3>
            <p>An AI helper for testers. It reads requirements from Spira, writes test cases and drafts bug reports. Vague steps get flagged, and nothing is sent until a person approves it.</p>
            <a href="https://github.com/saibykani/TouQA-AI" target="_blank" rel="noreferrer">Read the code <ArrowUpRight size={18} aria-hidden /></a>
          </article>

          <article className={`${s.card} ${s.saige}`} data-glow data-reveal style={{ "--i": 1 } as React.CSSProperties}>
            <div className={s.shot}><Image src="/saige-dashboard.jpg" alt="SaigeAI dashboard with sample data" width={1280} height={800} sizes="(max-width: 60rem) 85vw, 36rem" /></div>
            <h3>SaigeAI</h3>
            <p>A job-search assistant that may only use facts from your verified profile. If it can’t trace a claim, the claim is blocked.</p>
            <p className={s.links}>
              <a href="https://saige-ai.vercel.app" target="_blank" rel="noreferrer">Open the app <ArrowUpRight size={18} aria-hidden /></a>
              <a href="https://github.com/saibykani/SaigeAI" target="_blank" rel="noreferrer">Read the code <ArrowUpRight size={18} aria-hidden /></a>
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
