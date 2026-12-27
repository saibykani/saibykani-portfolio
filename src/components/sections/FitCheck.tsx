"use client";

import { useRef, useState } from "react";
import { Check, ClipboardCheck } from "lucide-react";
import Heading from "@/components/Heading";
import { checkFit, SAMPLE, type Fit } from "@/lib/fit";
import s from "./FitCheck.module.css";

export default function FitCheck() {
  const [text, setText] = useState("");
  const [fit, setFit] = useState<Fit | null>(null);
  const [run, setRun] = useState(0);
  const result = useRef<HTMLDivElement>(null);

  const check = (value: string) => {
    setFit(checkFit(value));
    setRun((r) => r + 1);
    if (window.innerWidth < 960) requestAnimationFrame(() => result.current?.scrollIntoView({ block: "start" }));
  };
  const total = fit ? fit.matched.length + fit.missing.length : 0;

  return (
    <section className={`section on-light ${s.section}`} id="fit">
      <div className="wrap">
        <Heading lines={["Hiring? Test me", "against *the job.*"]} />
        <p className="lede" data-reveal>Paste a job description. You’ll see which skills it names, which ones I have, and the proof. Nothing leaves your browser.</p>
        <div className={s.grid}>
          <form onSubmit={(e) => { e.preventDefault(); check(text); }}>
            <label htmlFor="jd">Job description</label>
            <textarea id="jd" value={text} onChange={(e) => setText(e.target.value)} rows={12} required />
            <div className={s.actions}>
              <button type="submit" className="btn dark">Run the check <ClipboardCheck aria-hidden /></button>
              <button type="button" className="btn ghost" onClick={() => { setText(SAMPLE); check(SAMPLE); }}>Use a sample job</button>
            </div>
          </form>
          <div className={s.result} ref={result}>
            <p className="sr" role="status">{fit ? `${fit.matched.length} of ${total} named skills matched.` : ""}</p>
            {!fit ? (
              <div className={s.empty} aria-hidden>
                {Array.from({ length: 40 }, (_, i) => <i key={i} style={{ "--k": (i * 7) % 40 } as React.CSSProperties} />)}
              </div>
            ) : total === 0 ? (
              <p className={s.none}>I couldn’t find any testing skills in that text. Try the requirements part of the job description.</p>
            ) : (
              <div key={run}>
                <p className={s.score}><b>{fit.matched.length}</b> of {total} skills it names are on my résumé</p>
                <ul>
                  {fit.matched.map((m, i) => (
                    <li key={m.name} style={{ "--i": Math.min(i, 14) } as React.CSSProperties}><Check aria-hidden /><b>{m.name}</b><span>{m.proof}</span></li>
                  ))}
                </ul>
                {fit.missing.length > 0 && <p className={s.missing}><b>Not on my résumé, so ask me:</b> {fit.missing.join(", ")}</p>}
                <a href="#contact" className="btn">Talk about this role</a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
