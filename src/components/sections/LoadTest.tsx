"use client";

import { useEffect, useRef, useState } from "react";
import Heading from "@/components/Heading";
import { isPaused, onMotionChange } from "@/lib/motion";
import { createRush, type Rush } from "@/lib/rush";
import { reducedMotion } from "@/lib/thermal";
import { useNear } from "@/lib/useNear";
import s from "./LoadTest.module.css";

const ACTS = [
  { title: "A normal day", text: "Customers arrive, pay and leave. Nobody waits." },
  { title: "Sale day, three times the crowd", text: "The queue builds and payments slow to a crawl. This is what I look for." },
  { title: "Same crowd, after the fix", text: "We fix what gave way, then I run the very same rush again." },
];

export default function LoadTest() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const rush = useRef<Rush | null>(null);
  const clock = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [act, setAct] = useState(0);

  const section = useRef<HTMLElement>(null);
  const near = useNear(section);

  useEffect(() => {
    if (!near) return;
    let visible = false;
    const still = () => reducedMotion() || isPaused();
    const r = createRush(canvas.current!, {
      scene: setAct,
      // These change several times a second, so they skip React
      wait: (v) => {
        if (!clock.current) return;
        clock.current.textContent = v.toFixed(1);
        clock.current.dataset.slow = v > 1 ? "yes" : "no";
      },
      progress: (i, p) =>
        list.current?.querySelectorAll<HTMLElement>("li").forEach((li, k) => li.style.setProperty("--p", String(k === i ? p : 0))),
    });
    rush.current = r;
    if (reducedMotion()) r.start(1);
    const sync = () => r.play(visible && !document.hidden && !still());
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    }, { threshold: 0.15 });
    io.observe(canvas.current!);
    const off = onMotionChange(sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      off();
      document.removeEventListener("visibilitychange", sync);
      r.destroy();
    };
  }, [near]);

  return (
    <section className={`section ${s.section}`} id="performance" ref={section}>
      <div className="wrap">
        <Heading lines={["Watch me break it,", "then fix it."]} />
        <p className="lede" data-reveal>Every dot is a customer trying to pay. The hotter the dot, the longer they’ve waited.</p>
      </div>

      <div className={s.show}>
        <canvas ref={canvas} role="img" aria-label="Customers streaming into a payment system. A rush makes a queue build up, then more servers open and it clears." />
        <div className={`wrap ${s.over}`} aria-hidden="true">
          <p className={s.clock}><b><span ref={clock as React.RefObject<HTMLSpanElement>}>0.2</span><small>s</small></b>to pay</p>
          <p className={s.paid}>Paid</p>
        </div>
      </div>

      <div className="wrap">
        <ol className={s.acts} ref={list}>
          {ACTS.map((a, i) => (
            <li key={a.title} data-on={i === act || undefined}>
              <button type="button" aria-current={i === act ? "step" : undefined} onClick={() => rush.current?.start(i)}>
                <span className={s.bar} aria-hidden />
                <b>{a.title}</b>
                <span>{a.text}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className={s.real} data-reveal>
          For real, I do this with <b>Apache JMeter</b> spread across several machines, sending UPI and card payments at <b>two to three times peak</b>. Then I read <b>Grafana</b> and the logs to find what gave way: a locked database, a memory leak, a service running late.
        </p>
        <p className={s.foot}>The animation is a small simulation, not data from a real system.</p>
      </div>
    </section>
  );
}
