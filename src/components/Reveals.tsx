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
      once.disconnect();
      live.disconnect();
    };
  }, []);
  return null;
}
