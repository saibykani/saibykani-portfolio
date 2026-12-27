"use client";

import { useEffect, useRef, useState } from "react";
import Heading from "@/components/Heading";
import { Users } from "lucide-react";
import { createRush, type Rush } from "@/lib/rush";
import type { Terrain } from "@/lib/terrain";
import { reducedMotion } from "@/lib/thermal";
import { useNear } from "@/lib/useNear";
import Fleet from "./Fleet";
import LoadShapes from "./LoadShapes";
import s from "./LoadTest.module.css";

const ACTS = [
  { title: "A normal day", text: "Customers arrive, pay and leave. Nobody waits." },
  { title: "Sale day, three times the crowd", text: "The queue builds and payments slow to a crawl. This is what I look for." },
  { title: "Same crowd, after the fix", text: "We fix what gave way, then I run the very same rush again." },
];

export default function LoadTest() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const land = useRef<HTMLCanvasElement>(null);
  const counters = useRef<HTMLDListElement>(null);
  const rush = useRef<Rush | null>(null);
  const clock = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [act, setAct] = useState(0);

  const section = useRef<HTMLElement>(null);
  const near = useNear(section);

  useEffect(() => {
    if (!near) return;
    let visible = false;
    let landVisible = false;
    let gone = false;
    let terrain: Terrain | null = null;
    const early: Float32Array[] = []; // moments that passed before the city was ready
    // The 3D library arrives only now, when this section is close
    import("@/lib/city")
      .then(({ createCity }) => createCity(land.current!))
      .catch(async () => (await import("@/lib/terrain")).createTerrain(land.current!))
      .then((t) => {
        if (gone) return t.destroy();
        early.forEach((w) => t.push(w));
        terrain = t;
        sync();
      })
      .catch(() => {});
    const r = createRush(canvas.current!, {
      scene: setAct,
      sample: (now) => {
        if (terrain) terrain.push(now.waits);
        else if (early.push(now.waits.slice()) > 40) early.shift();
        const dd = counters.current?.querySelectorAll("dd");
        if (dd) [now.waiting, now.paidPerSecond, now.servers].forEach((n, i) => (dd[i].textContent = String(n)));
      },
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
    const sync = () => {
      const go = !document.hidden && !reducedMotion();
      r.play(go && (visible || landVisible), visible);
      terrain?.play(go && landVisible);
    };
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === canvas.current) visible = e.isIntersecting;
        else landVisible = e.isIntersecting;
      }
      sync();
    });
    io.observe(canvas.current!);
    io.observe(land.current!);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      r.destroy();
      gone = true;
      terrain?.destroy();
    };
  }, [near]);

  return (
    <section className={`section ${s.section}`} id="performance" ref={section}>
      <div className="wrap">
        <Heading lines={["Watch me *break it,*", "then *fix it.*"]} />
        <p className="lede" data-reveal>Every dot is a customer trying to pay. The hotter the dot, the longer they’ve waited. Click into the crowd to send more.</p>
      </div>

      <div className={s.arena}>
      <div className={s.show}>
        <canvas ref={canvas} onClick={(e) => { const b = e.currentTarget.getBoundingClientRect(); rush.current?.surge(e.clientX - b.left, e.clientY - b.top); }} role="img" aria-label="Customers streaming into a payment system. A rush makes a queue build up, then more servers open and it clears." />
        <div className={`wrap ${s.over}`} aria-hidden="true">
          <p className={s.clock}><b><span ref={clock as React.RefObject<HTMLSpanElement>}>0.2</span><small>s</small></b>to pay</p>
          <p className={s.paid}>Paid</p>
        </div>
      </div>
        <button type="button" className={`btn ${s.surge}`} onClick={() => rush.current?.surge()}>Send 60 more people <Users aria-hidden /></button>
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
      </div>

      <div className={s.land}>
        <canvas ref={land} role="img" aria-label="The same rush seen as a landscape of waiting times. The peak slides towards slow when the queue builds and returns to fast after the fix." />
        <div className={`wrap ${s.landOver}`}>
          <h3>The same rush in 3D</h3>
          <dl ref={counters} aria-hidden="true">
            <div><dt>waiting</dt><dd>0</dd></div>
            <div><dt>paid each second</dt><dd>0</dd></div>
            <div><dt>servers open</dt><dd>3</dd></div>
          </dl>
          <p className={s.axis} aria-hidden="true"><span>Fast payments</span><span>Slow payments</span></p>
        </div>
      </div>

      <LoadShapes />

      <div className={`wrap ${s.fleetRow}`}>
        <div>
          <h3 className={s.sub} data-reveal>One computer can’t fake a crowd</h3>
          <p className={s.real} data-reveal>So I run <b>Apache JMeter</b> on several machines at once, sending UPI and card payments at <b>two to three times peak</b>. Then I read <b>Grafana</b> and the logs to find what gave way: a locked database, a memory leak, a service running late.</p>
        </div>
        <Fleet />
      </div>
      <div className="wrap">
        <p className={s.foot}>The animations are small simulations, not data from real systems.</p>
      </div>
    </section>
  );
}
