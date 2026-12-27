"use client";

import { useEffect, useRef, useState } from "react";
import { createShapes, type Shapes } from "@/lib/loadShapes";
import { reducedMotion } from "@/lib/thermal";
import s from "./LoadShapes.module.css";

const TESTS = [
  { name: "Load", ask: "Does it cope with a normal busy day?" },
  { name: "Stress", ask: "Where does it break, and how badly?" },
  { name: "Spike", ask: "What if everyone turns up at once?" },
  { name: "Endurance", ask: "Is it still healthy hours later?" },
];
const SECONDS = 6;

export default function LoadShapes() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const shapes = useRef<Shapes | null>(null);
  const [on, setOn] = useState(0);

  useEffect(() => {
    const el = canvas.current!;
    let i = 0;
    const api = createShapes(el, { seconds: SECONDS, still: reducedMotion(), done: () => pick((i + 1) % TESTS.length) });
    const pick = (n: number) => {
      i = n;
      setOn(n);
      api.show(n);
    };
    shapes.current = { ...api, show: pick };
    let seen = false;
    const sync = () => api.play(seen && !document.hidden);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      api.destroy();
    };
  }, []);

  return (
    <div className={`wrap ${s.shapes}`}>
      <h3 data-reveal>Four ways I push a system</h3>
      <div className={s.plot}>
        <canvas ref={canvas} role="img" aria-label={`${TESTS[on].name} test: the shape of the crowd over time, against the point where the system starts to give way.`} />
        <p aria-hidden="true">Starts to give way</p>
      </div>
      <ul>
        {TESTS.map((t, i) => (
          <li key={t.name}>
            <button type="button" aria-pressed={i === on} onClick={() => shapes.current?.show(i)}><b>{t.name}</b><span>{t.ask}</span></button>
          </li>
        ))}
      </ul>
    </div>
  );
}
