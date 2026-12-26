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
  const fps = useRef<HTMLElement>(null);
  const ms = useRef<HTMLElement>(null);
  const count = useRef<HTMLElement>(null);
  const [load, setLoad] = useState(1);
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
          // Written straight to the DOM: these change twice a second and need no re-render
          onStats: (st) => {
            if (fps.current) fps.current.textContent = st.fps ? String(st.fps) : "–";
            if (ms.current) ms.current.textContent = st.ms ? st.ms.toFixed(1) : "–";
            if (count.current) count.current.textContent = st.particles.toLocaleString("en-IN");
          },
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

  const change = (v: number) => {
    setLoad(v);
    portrait.current?.setLoad(v);
  };

  return (
    <section className={s.hero} id="top" style={{ "--load": (load - 1) / 2 } as React.CSSProperties}>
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

        <div className={s.rig}>
          <div className={s.rigTop}>
            <label htmlFor="hero-load">Load test this page</label>
            <output htmlFor="hero-load">{load.toFixed(1)}<span className="x">×</span></output>
          </div>
          <input id="hero-load" type="range" aria-valuetext={`${load.toFixed(1)} times`} min={1} max={3} step={0.1} value={load} onChange={(e) => change(Number(e.target.value))} />
          <dl className={s.stats}>
            <div><dt>particles</dt><dd ref={count}>–</dd></div>
            <div><dt>ms per frame</dt><dd ref={ms}>–</dd></div>
            <div><dt>frames per sec</dt><dd ref={fps}>–</dd></div>
          </dl>
          <div className={s.foot}>
          <p className={s.note}>{state === "still" ? "Motion is off, following your system setting." : state === "fallback" ? "Your browser can’t run the live version." : "Measured live in your browser."}</p>
            {state === "live" && (
              <button type="button" className={s.pause} onClick={() => { setPaused(!paused); setPausedState(!paused); }}>
                {paused ? <Play aria-hidden /> : <Pause aria-hidden />}{paused ? "Resume motion" : "Pause motion"}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
