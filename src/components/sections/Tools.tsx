"use client";

import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Heading from "@/components/Heading";
import { isPaused, onMotionChange } from "@/lib/motion";
import { reducedMotion } from "@/lib/thermal";
import s from "./Tools.module.css";

const TOOLS: [name: string, use: string, tone: string, dark?: boolean][] = [
  ["Java", "The language behind every framework I build", "#0b0812"],
  ["Selenium", "Drives real browsers through checkout", "#1d1250"],
  ["Cucumber", "Tests written so anyone can read them", "#4d1159"],
  ["TestNG", "Runs the suites and reports the damage", "#a01b4b"],
  ["REST Assured", "Asks the API hard questions", "#7c1d1f"],
  ["Postman", "Quick checks, then a Newman schedule", "#ffbc42", true],
  ["JMeter", "Sends a crowd, from several machines", "#fff3d0", true],
  ["Grafana", "Shows me where it started to hurt", "#14304f"],
  ["Jenkins", "Runs everything while we sleep", "#0b0812"],
  ["MySQL", "Where settlements are proved", "#1d1250"],
  ["MongoDB", "Where transactions leave their trail", "#4d1159"],
  ["Jira", "Every defect, traced to its cause", "#a01b4b"],
];
const STEP = 360 / TOOLS.length;

/** A drum of tool cards. Spin it by dragging, swiping or with the buttons. */
export default function Tools() {
  const stage = useRef<HTMLDivElement>(null);
  const drum = useRef<HTMLUListElement>(null);
  const nudge = useRef<(d: number) => void>(() => {});

  useEffect(() => {
    const el = stage.current!;
    let angle = 0, speed = 0, goal: number | null = null, raf = 0, last = 0, seen = false, drag = false, hover = false, x0 = 0;
    const paint = () => {
      drum.current!.style.transform = `translateZ(calc(var(--r) * -1)) rotateY(${angle.toFixed(2)}deg)`;
    };
    const quiet = () => reducedMotion() || isPaused();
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
    const off = onMotionChange(go);
    paint();
    return () => {
      stop();
      io.disconnect();
      off();
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerenter", over);
      el.removeEventListener("pointerleave", over);
    };
  }, []);

  return (
    <section className={`section ${s.section}`} id="tools">
      <div className={`wrap ${s.head}`}>
        <Heading lines={["Give it a spin."]} />
        <p className="lede" data-reveal>The tools I use, and what I use them for.</p>
        <div className={s.arrows}>
          <button type="button" onClick={() => nudge.current(1)} aria-label="Previous tool"><ArrowLeft aria-hidden /></button>
          <button type="button" onClick={() => nudge.current(-1)} aria-label="Next tool"><ArrowRight aria-hidden /></button>
        </div>
      </div>
      <div className={s.stage} ref={stage}>
        <ul className={s.drum} ref={drum}>
          {TOOLS.map(([name, use, tone, dark], i) => (
            <li key={name} style={{ "--a": `${i * STEP}deg`, background: tone, color: dark ? "var(--ink)" : "var(--bone)" } as React.CSSProperties}>
              <b>{name}</b><span>{use}</span>
            </li>
          ))}
        </ul>
        <div className={s.floor} aria-hidden="true" />
      </div>
    </section>
  );
}
