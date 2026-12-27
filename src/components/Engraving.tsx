"use client";

import { useEffect, useRef } from "react";
import { engrave } from "@/lib/engrave";
import { reducedMotion } from "@/lib/thermal";
import s from "./Engraving.module.css";

/**
 * A banknote rosette behind a section. Two engraved layers turn against each other and the pointer
 * slides one over the other. They are drawn once; after that the graphics chip only turns them.
 */
export default function Engraving({ plate = 0, inks, x, y, size, strength = 0.5, className = "" }: { plate?: number; inks: [string, string]; x: string; y: string; size: string; strength?: number; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [a, b] = inks;
  useEffect(() => {
    const el = box.current!;
    const layers = [...el.querySelectorAll("canvas")];
    let near = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === near) return;
      near = e.isIntersecting;
      // Drawn just before it is needed and let go once it is far away, to stay light on memory
      layers.forEach((c, i) => {
        if (near) engrave(c, plate, i, [a, b], Math.round(Math.min(1300, el.offsetWidth * Math.min(devicePixelRatio, 1.6))));
        else c.width = c.height = 0;
      });
    }, { rootMargin: "500px 0px" });
    io.observe(el);
    const move = (e: PointerEvent) => {
      if (near && e.pointerType === "mouse") layers[1].style.translate = `${((e.clientX / innerWidth - 0.5) * 5).toFixed(2)}% ${((e.clientY / innerHeight - 0.5) * 5).toFixed(2)}%`;
    };
    if (!reducedMotion()) window.addEventListener("pointermove", move, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("pointermove", move);
    };
  }, [plate, a, b]);
  return (
    <div className={`${s.field} ${className}`} aria-hidden="true" data-live="off">
      <div ref={box} className={s.plate} style={{ left: x, top: y, width: size, opacity: strength }}>
        <canvas /><canvas />
      </div>
    </div>
  );
}
