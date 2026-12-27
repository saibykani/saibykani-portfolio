"use client";

import { useEffect, useRef } from "react";

export default function Aurora() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let stop: (() => void) | null = null;
    let dead = false;
    const go = () => import("@/lib/aurora").then(({ startAurora }) => {
      if (!dead) stop = startAurora(canvas.current!);
    });
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      dead = true;
      window.removeEventListener("load", go);
      stop?.();
    };
  }, []);
  return <canvas ref={canvas} className="aurora" aria-hidden="true" />;
}
