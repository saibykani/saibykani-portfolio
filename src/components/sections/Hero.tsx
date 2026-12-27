"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, FileText } from "lucide-react";
import { reducedMotion } from "@/lib/thermal";
import Bubbles from "@/components/Bubbles";
import Num from "@/components/Num";
import data from "@/data/resumeData.json";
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
      <Bubbles spots={[[8, 20, 7], [33, 12, 3.5], [22, 33, 1.8], [96, 92, 7], [87, 14, 2]]} />
      <svg className={s.halo} viewBox="-500 -500 1000 1000" aria-hidden="true">
        <g className={s.ringA}><circle r="330" fill="none" stroke="#ff8a6b" strokeWidth="26" strokeDasharray="3 31.5" /></g>
        <g className={s.ringB}><circle r="400" fill="none" stroke="#f0379a" strokeWidth="2.5" strokeDasharray="500 126" strokeLinecap="round" /><circle cx="400" r="11" fill="#ffd27d" /><circle cx="-400" r="6" fill="#f1ecff" /></g>
        <g className={s.ringC}><circle r="468" fill="none" stroke="#7a2bff" strokeWidth="9" strokeDasharray="1.5 23" /><circle cy="468" r="8" fill="#7df3e1" /></g>
        {/* Fades the rings out behind the shoulders */}
        <defs><radialGradient id="dusk"><stop offset=".3" stopColor="#07051a" stopOpacity=".96" /><stop offset=".62" stopColor="#07051a" stopOpacity=".72" /><stop offset="1" stopColor="#07051a" stopOpacity="0" /></radialGradient></defs>
        <ellipse cx="0" cy="330" rx="560" ry="430" fill="url(#dusk)" />
      </svg>
      <Image src="/portrait.webp" alt="" width={900} height={1125} preload fetchPriority="high" quality={60} sizes="(max-width: 60rem) 90vw, 50vw" className={s.photo} />
      <canvas ref={canvas} className={s.canvas} data-state={state} role="img" aria-label="Portrait of Sai Krishna Bykani" />

      <div className={`wrap ${s.content}`}>
        <div className={s.text}>
          <h1 className={s.name}>
            <span>Sai Krishna</span> <span><em className="foil">Bykani</em></span>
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
      </div>
    </section>
  );
}
