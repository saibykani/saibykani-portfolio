"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, FileText, Pause, Play } from "lucide-react";
import { reducedMotion } from "@/lib/thermal";
import { setPaused } from "@/lib/motion";
import type { Portrait } from "@/lib/particlePortrait";
import s from "./Hero.module.css";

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
      <canvas ref={canvas} className={s.canvas} data-state={state} role="img" aria-label="Portrait of Sai Krishna Bykani drawn in heat-coloured particles" />
      {state === "fallback" && <div className={s.fallback} aria-hidden />}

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

        {state === "live" && (
          <button type="button" className={s.pause} onClick={() => { setPaused(!paused); setPausedState(!paused); }}>
            {paused ? <Play aria-hidden /> : <Pause aria-hidden />}{paused ? "Resume motion" : "Pause motion"}
          </button>
        )}
      </div>
    </section>
  );
}
