"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, FileText, Pause, Play } from "lucide-react";
import { reducedMotion } from "@/lib/thermal";
import Num from "@/components/Num";
import data from "@/data/resumeData.json";
import { setPaused } from "@/lib/motion";
import type { Portrait } from "@/lib/particlePortrait";
import s from "./Hero.module.css";

const { kpis } = data.experience[0];
const FACTS: [string, string][] = [
  [kpis.testCases, "test cases"],
  [kpis.apisTested, "APIs tested"],
  [kpis.peakLoad, "peak load, handled"],
];

export default function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const portrait = useRef<Portrait | null>(null);
  const [paused, setPausedState] = useState(false);
  const [state, setState] = useState<"loading" | "live" | "still" | "fallback">("loading");

  useEffect(() => {
    let dead = false;
    const still = reducedMotion();
    // The photo and text come first; particles wait until the page has settled
    const settled = document.readyState === "complete" ? Promise.resolve() : new Promise<unknown>((r) => window.addEventListener("load", r, { once: true }));
    settled
      .then(() => import("@/lib/particlePortrait"))
      .then(({ createPortrait }) =>
        createPortrait(canvas.current!, {
          still,
          cancelled: () => dead,
          onLost: () => !dead && setState("fallback"),
          onReady: () => !dead && setState(still ? "still" : "live"),
        }),
      )
      .then((p) => {
        if (dead) p?.destroy();
        else if (p) portrait.current = p;
        else setState("fallback");
      })
      .catch(() => !dead && setState("fallback"));
    return () => {
      dead = true;
      portrait.current?.destroy();
      portrait.current = null;
    };
  }, []);

  return (
    <section className={s.hero} id="top">
      <div className={s.glow} aria-hidden />
      <svg className={s.halo} viewBox="-500 -500 1000 1000" aria-hidden="true">
        <g className={s.ringA}><circle r="330" fill="none" stroke="#f26a28" strokeWidth="26" strokeDasharray="3 31.5" /></g>
        <g className={s.ringB}><circle r="400" fill="none" stroke="#c4265c" strokeWidth="2.5" strokeDasharray="500 126" strokeLinecap="round" /><circle cx="400" r="11" fill="#ffbc42" /><circle cx="-400" r="6" fill="#fff3d0" /></g>
        <g className={s.ringC}><circle r="468" fill="none" stroke="#701678" strokeWidth="9" strokeDasharray="1.5 23" /><circle cy="468" r="8" fill="#6ee7b7" /></g>
        {/* Fades the rings out behind the shoulders */}
        <defs><linearGradient id="dusk" x2="0" y2="1"><stop offset="0" stopColor="#0b0812" stopOpacity="0" /><stop offset=".28" stopColor="#0b0812" /><stop offset=".62" stopColor="#0b0812" /><stop offset="1" stopColor="#0b0812" stopOpacity="0" /></linearGradient></defs>
        <rect x="-520" y="-90" width="1040" height="960" fill="url(#dusk)" />
      </svg>
      <Image src="/portrait.webp" alt="" width={900} height={1125} preload fetchPriority="high" quality={60} sizes="(max-width: 60rem) 90vw, 50vw" className={s.photo} />
      <canvas ref={canvas} className={s.canvas} data-state={state} role="img" aria-label="Portrait of Sai Krishna Bykani" />

      <div className={`wrap ${s.content}`}>
        <div className={s.text}>
          <h1 className={s.name}>
            <span>Sai Krishna</span> <span>Bykani</span>
          </h1>
          <p className={s.roles}>Automation, Performance &amp; AI Test Engineer</p>
          <p className={s.lead}>
            I test payment systems. I automate the flows, push them to three times peak load, and I’m bringing the same habits to AI.
          </p>
          <div className={s.actions}>
            <a className="btn" href="#work">See my work <ArrowDown aria-hidden /></a>
            <a className="btn ghost" href="/resume">Résumé <FileText aria-hidden /></a>
          </div>
        </div>

        <ul className={s.facts}>
          {FACTS.map(([n, label], i) => (
            <li key={label} style={{ "--i": i } as React.CSSProperties}><b><Num>{n}</Num></b>{label}</li>
          ))}
        </ul>

        {state === "live" && (
          <button type="button" className={s.pause} onClick={() => { setPaused(!paused); setPausedState(!paused); }}>
            {paused ? <Play aria-hidden /> : <Pause aria-hidden />}{paused ? "Resume motion" : "Pause motion"}
          </button>
        )}
      </div>
    </section>
  );
}
