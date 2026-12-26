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
    import("@/lib/particlePortrait")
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
      <Image src="/portrait.webp" alt="" width={900} height={1125} priority sizes="(max-width: 60rem) 90vw, 50vw" className={s.photo} data-state={state} />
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
