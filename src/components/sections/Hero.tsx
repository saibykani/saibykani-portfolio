"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, FileText } from "lucide-react";
import { reducedMotion } from "@/lib/thermal";
import Num from "@/components/Num";
import data from "@/data/resumeData.json";
import type { Hero3D } from "@/lib/hero3d";
import s from "./Hero.module.css";

const { kpis } = data.experience[0];
const FACTS: [string, string][] = [
  [kpis.testCases, "test cases"],
  [kpis.apisTested, "APIs tested"],
  [kpis.peakLoad, "peak load, handled"],
];

export default function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    let dead = false;
    let show: Hero3D | null = null;
    // The photo and text come first; the 3D scene joins once the page has settled
    const settled = document.readyState === "complete" ? Promise.resolve() : new Promise<unknown>((r) => window.addEventListener("load", r, { once: true }));
    settled
      .then(() => photo.current!.decode().catch(() => {}))
      // On phones, wait for a quiet moment so the first scroll is never held up
      .then(() => new Promise<void>((r) => ("requestIdleCallback" in window && window.innerWidth < 960 ? requestIdleCallback(() => r(), { timeout: 2500 }) : r())))
      .then(() => import("@/lib/hero3d"))
      .then(({ startHero }) => startHero(canvas.current!, photo.current!, { still: reducedMotion(), cancelled: () => dead, onReady: () => !dead && setOn(true), onLost: () => !dead && setOn(false) }))
      .then((h) => (dead ? h?.destroy() : (show = h)))
      .catch(() => {}); // no WebGL: the photo stands on its own
    return () => {
      dead = true;
      show?.destroy();
    };
  }, []);

  return (
    <section className={s.hero} id="top">
      <div className={s.glow} aria-hidden />
      <Image ref={photo} src="/portrait-cut.webp" alt="Sai Krishna Bykani" width={900} height={1125} preload fetchPriority="high" quality={60} sizes="(max-width: 60rem) 90vw, 50vw" className={s.photo} />
      <canvas ref={canvas} className={s.canvas} data-on={on || undefined} aria-hidden="true" />

      <div className={`wrap ${s.content}`}>
        <div className={s.text}>
          <h1 className={s.name}>
            <span><i>Sai Krishna</i></span> <span><i><em className="accent">Bykani</em></i></span>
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
