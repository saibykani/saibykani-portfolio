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
    );
    document.querySelectorAll("[data-reveal], .stretch").forEach((el) => once.observe(el));
    document.querySelectorAll("[data-live]").forEach((el) => live.observe(el));
    return () => {
      once.disconnect();
      live.disconnect();
    };
  }, []);
  return null;
}
