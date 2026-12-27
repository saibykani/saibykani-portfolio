"use client";

import Image from "next/image";
import type { PointerEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import Engraving from "@/components/Engraving";
import Heading from "@/components/Heading";
import data from "@/data/resumeData.json";
import s from "./Certifications.module.css";

const SIZE: Record<string, [number, number]> = { "google-ai-essentials": [1287, 994], "ibm-ai-fundamentals": [802, 620] };

export default function Certifications() {
  // Tilt and sheen run on CSS variables, so React never re-renders on pointer moves
  const tilt = (e: PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", String((e.clientX - r.left) / r.width));
    e.currentTarget.style.setProperty("--y", String((e.clientY - r.top) / r.height));
  };
  const rest = (e: PointerEvent<HTMLAnchorElement>) => {
    e.currentTarget.style.setProperty("--x", "0.5");
    e.currentTarget.style.setProperty("--y", "0.5");
  };

  return (
    <section className={`section on-light ${s.section}`} id="certifications">
      <Engraving plate={0} inks={["#1b6b78", "#8f1d40"]} x="92%" y="13rem" size="clamp(22rem, 46vw, 44rem)" strength={0.4} />
      <div className="wrap">
        <Heading lines={["Certified", "in *AI.*"]} />
        <div className={s.grid}>
          {data.certifications.map((c, i) => (
            <article key={c.id} data-reveal style={{ "--i": i } as React.CSSProperties}>
              <a href={c.url} target="_blank" rel="noreferrer" className={s.frame} onPointerMove={tilt} onPointerLeave={rest} aria-label={`Verify ${c.name} from ${c.issuer}`}>
                <span className={s.sheet}>
                  <Image src={c.image} alt={`${c.name} certificate`} width={SIZE[c.id][0]} height={SIZE[c.id][1]} sizes="(max-width: 60rem) 92vw, 38rem" />
                </span>
              </a>
              <h3>{c.name}</h3>
              <p>{c.issuer}, {c.issued}{"courses" in c && c.courses ? `. ${c.courses.length} courses, from prompting to responsible AI.` : ""}</p>
              <a href={c.url} target="_blank" rel="noreferrer" className={s.verify}>Verify on {c.issuer === "IBM" ? "Credly" : c.platform} <ArrowUpRight size={18} aria-hidden /></a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
