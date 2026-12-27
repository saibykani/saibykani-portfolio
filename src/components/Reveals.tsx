"use client";

import { useEffect } from "react";

/**
 * One observer for the whole page: marks elements as they arrive, and marks
 * [data-live] scenes only while visible so their animations stop off screen.
 */
export default function Reveals() {
  useEffect(() => {
    const once = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          (e.target as HTMLElement).dataset.in = "";
          once.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    const live = new IntersectionObserver((entries) =>
      entries.forEach((e) => e.target.setAttribute("data-live", e.isIntersecting ? "on" : "off")),
      { rootMargin: "160px 0px" },
    );
    document.querySelectorAll("[data-reveal], .stretch").forEach((el) => once.observe(el));
    document.querySelectorAll("[data-live]").forEach((el) => live.observe(el));
    // Lay out the rest of the page a section at a time, in spare moments
    const rest = [...document.querySelectorAll<HTMLElement>("main > section")];
    const ready = (el?: HTMLElement) => el && (el.dataset.ready = "");
    const spare = (fn: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(fn, { timeout: 1200 }) : setTimeout(fn, 60));
    let timer = 0;
    const next = () => {
      ready(rest.shift());
      if (rest.length) spare(next);
    };
    const all = () => rest.splice(0).forEach(ready);
    if (location.hash) all();
    else timer = window.setTimeout(() => spare(next), 900);
    // A jump needs true positions straight away
    const jump = (e: MouseEvent) => (e.target as Element).closest?.('a[href*="#"]') && all();
    document.addEventListener("click", jump, true);

    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sparks = (e: MouseEvent) => {
      if (calm || document.documentElement.hasAttribute("data-paused") || !(e.target as Element).closest?.(".btn") || !e.clientX) return;
      for (let i = 0; i < 14; i++) {
        const dot = document.createElement("i");
        dot.className = "spark";
        dot.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;background:${["#ffbc42", "#f26a28", "#c4265c", "#fff3d0"][i % 4]}`;
        document.body.append(dot);
        const a = (i / 14) * Math.PI * 2 + Math.random();
        const d = 40 + Math.random() * 60;
        dot.animate([{ transform: "scale(1)" }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 26}px) scale(0)` }], { duration: 550 + Math.random() * 350, easing: "cubic-bezier(.15,.7,.3,1)" }).onfinish = () => dot.remove();
      }
    };
    document.addEventListener("click", sparks);

    // Numbers count up the first time they are seen
    const count = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        count.unobserve(e.target);
        const node = [...e.target.childNodes].find((n) => n.nodeType === 3 && /^\d+(\.\d+)?$/.test(n.nodeValue ?? ""));
        if (!node || calm) return;
        const end = node.nodeValue!;
        const digits = end.split(".")[1]?.length ?? 0;
        const t0 = performance.now();
        const tick = (now: number) => {
          const k = Math.min(1, (now - t0) / 1100);
          node.nodeValue = k < 1 ? (Number(end) * (1 - (1 - k) ** 4)).toFixed(digits) : end;
          if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
    );
    document.querySelectorAll("[data-count]").forEach((el) => count.observe(el));

    // Cards marked data-glow light up under the pointer
    const glow = (e: PointerEvent) => {
      const card = (e.target as Element).closest?.<HTMLElement>("[data-glow]");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--gx", `${e.clientX - r.left}px`);
      card.style.setProperty("--gy", `${e.clientY - r.top}px`);
    };
    if (matchMedia("(hover: hover)").matches) document.addEventListener("pointermove", glow, { passive: true });
    return () => {
      document.removeEventListener("pointermove", glow);
      clearTimeout(timer);
      document.removeEventListener("click", jump, true);
      document.removeEventListener("click", sparks);
      count.disconnect();
      once.disconnect();
      live.disconnect();
    };
  }, []);
  return null;
}
