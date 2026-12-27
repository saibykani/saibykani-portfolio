"use client";

import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Heading from "@/components/Heading";
import { reducedMotion } from "@/lib/thermal";
import ToolLogo from "./ToolLogo";
import s from "./Tools.module.css";

const TOOLS: [name: string, use: string, id: string, ink: string][] = [
  ["Java", "The language behind every framework I build", "java", "#0074bd"],
  ["Selenium", "Drives real browsers through checkout", "selenium", "#43b02a"],
  ["Cucumber", "Tests written so anyone can read them", "cucumber", "#00a818"],
  ["TestNG", "Runs the suites and reports the damage", "testng", "#c2571a"],
  ["REST Assured", "Asks the API hard questions", "rest", "#1b6b78"],
  ["Postman", "Quick checks, then a Newman schedule", "postman", "#f37036"],
  ["JMeter", "Sends a crowd, from several machines", "jmeter", "#d22128"],
  ["Grafana", "Shows me where it started to hurt", "grafana", "#f2682a"],
  ["Jenkins", "Runs everything while we sleep", "jenkins", "#d33833"],
  ["MySQL", "Where settlements are proved", "mysql", "#00618a"],
  ["MongoDB", "Where transactions leave their trail", "mongodb", "#439934"],
  ["Jira", "Every defect, traced to its cause", "jira", "#2684ff"],
];
const STEP = 360 / TOOLS.length;

/** The engraved ring behind every logo: one petal curve, turned a little ten times. */
const ROSETTE = Array.from({ length: 10 }, (_, k) =>
  "M" + Array.from({ length: 181 }, (_, i) => {
    const a = (i / 180) * Math.PI * 2;
    const r = 84 + 13 * Math.sin(a * 9 + (k / 10) * Math.PI * 2);
    return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  }).join("L") + "Z");

/** A drum of tool cards. Spin it by dragging, swiping or with the buttons. */
export default function Tools() {
  const stage = useRef<HTMLDivElement>(null);
  const drum = useRef<HTMLUListElement>(null);
  const nudge = useRef<(d: number) => void>(() => {});

  useEffect(() => {
    const el = stage.current!;
    let angle = 0, speed = 0, goal: number | null = null, raf = 0, last = 0, seen = false, drag = false, hover = false, x0 = 0;
    const cards = [...drum.current!.children] as HTMLElement[];
    let front = -1;
    const paint = () => {
      // Only the cards facing you move their logos
      const f = (((Math.round(-angle / STEP) % cards.length) + cards.length) % cards.length);
      if (f !== front) {
        front = f;
        cards.forEach((c, i) => {
          const gap = Math.min((i - f + cards.length) % cards.length, (f - i + cards.length) % cards.length);
          c.toggleAttribute("data-near", gap < 2);
          c.toggleAttribute("data-front", gap === 0);
        });
      }
      drum.current!.style.transform = `translateZ(calc(var(--r) * -1)) rotateY(${angle.toFixed(2)}deg)`;
    };
    const quiet = reducedMotion;
    const loop = (now: number) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      if (goal !== null) {
        angle += (goal - angle) * Math.min(1, dt * 7);
        if (Math.abs(goal - angle) < 0.1) goal = null;
      } else if (!drag) {
        const rest = hover || quiet() ? 0 : -9;
        speed += (rest - speed) * Math.min(1, dt * 1.6);
        angle += speed * dt;
      }
      paint();
      raf = requestAnimationFrame(loop);
      if (goal === null && !drag && quiet() && Math.abs(speed) < 0.2) stop();
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    };
    const go = () => {
      if (!raf && seen) raf = requestAnimationFrame(loop);
    };
    nudge.current = (d) => {
      goal = (Math.round((goal ?? angle) / STEP) + d) * STEP;
      if (reducedMotion()) {
        angle = goal;
        goal = null;
        paint();
      } else go();
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) go();
      else stop();
    });
    io.observe(el);
    const down = (e: PointerEvent) => {
      drag = true;
      goal = null;
      speed = 0;
      x0 = e.clientX;
      go();
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const d = (e.clientX - x0) * 0.24;
      x0 = e.clientX;
      angle += d;
      speed = d * 45;
    };
    const up = () => (drag = false);
    const over = (e: PointerEvent) => (hover = e.pointerType === "mouse" && e.type === "pointerenter");
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    el.addEventListener("pointerenter", over);
    el.addEventListener("pointerleave", over);
    paint();
    return () => {
      stop();
      io.disconnect();
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerenter", over);
      el.removeEventListener("pointerleave", over);
    };
  }, []);

  return (
    <section className={`section on-light ${s.section}`} id="tools">
      <div className={`wrap ${s.head}`}>
        <Heading lines={["Give it *a spin.*"]} />
        <p className="lede" data-reveal>The tools I use, and what I use them for.</p>
        <div className={s.arrows}>
          <button type="button" onClick={() => nudge.current(1)} aria-label="Previous tool"><ArrowLeft aria-hidden /></button>
          <button type="button" onClick={() => nudge.current(-1)} aria-label="Next tool"><ArrowRight aria-hidden /></button>
        </div>
      </div>
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}><defs><g id="guilloche">{ROSETTE.map((d, i) => <path key={i} d={d} fill="none" stroke="currentColor" strokeWidth=".7" />)}</g></defs></svg>
      <div className={s.stage} ref={stage} data-live="off">
        <ul className={s.drum} ref={drum}>
          {TOOLS.map(([name, use, id, ink], i) => (
            <li key={name} style={{ "--a": `${i * STEP}deg`, "--brand": ink } as React.CSSProperties}>
              <b>{name}</b>
              <div className={s.medal} aria-hidden="true">
                <svg viewBox="-100 -100 200 200" className={s.guilloche}><use href="#guilloche" /></svg>
                <ToolLogo id={id} />
              </div>
              <span>{use}</span>
            </li>
          ))}
        </ul>
        <div className={s.floor} aria-hidden="true" />
      </div>
    </section>
  );
}
