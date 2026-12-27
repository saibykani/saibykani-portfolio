"use client";

import { useEffect, useState } from "react";
import { Check, ClipboardCopy } from "lucide-react";
import { flushSync } from "react-dom";
import { AREAS, PLAYS, type AreaId } from "@/lib/playbook";
import { reducedMotion } from "@/lib/thermal";
import s from "./playbook.module.css";

export default function Plays() {
  const [area, setArea] = useState<AreaId | "all">("all");
  const [picked, setPicked] = useState<number[]>([]);
  const [copied, setCopied] = useState(false);
  const shown = PLAYS.map((p, i) => ({ ...p, i })).filter((p) => area === "all" || p.area === area);

  useEffect(() => {
    const h = location.hash.slice(1);
    if (AREAS.some((a) => a.id === h)) setArea(h as AreaId);
  }, []);

  const filter = (id: AreaId | "all") => {
    if (!("startViewTransition" in document) || reducedMotion()) return setArea(id);
    document.startViewTransition(() => flushSync(() => setArea(id)));
  };
  const toggle = (i: number) => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));

  const chosen = picked.length ? PLAYS.filter((_, i) => picked.includes(i)) : shown;
  const copy = async () => {
    const text = chosen.map((p) => `- [ ] ${p.title}: ${p.check}`).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy these checks", text);
    }
  };

  return (
    <section className="wrap" id="plays" aria-label="Checks">
      <div className={s.bar}>
        <div className={s.filters} role="group" aria-label="Filter by area">
          <button type="button" aria-pressed={area === "all"} onClick={() => filter("all")}>All</button>
          {AREAS.map((a) => <button key={a.id} type="button" aria-pressed={area === a.id} onClick={() => filter(a.id)}>{a.name}</button>)}
        </div>
        <button type="button" className="btn dark" onClick={copy}>
          {copied ? <Check aria-hidden /> : <ClipboardCopy aria-hidden />}
          <span role="status">{copied ? "Copied" : `Copy ${chosen.length} ${chosen.length === 1 ? "check" : "checks"}`}</span>
        </button>
      </div>
      <ul className={s.grid}>
        {shown.map((p) => {
          const a = AREAS.find((x) => x.id === p.area)!;
          const on = picked.includes(p.i);
          return (
            <li key={p.i} style={{ viewTransitionName: `play-${p.i}` } as React.CSSProperties}>
              <label className={s.card} data-glow data-on={on || undefined} style={{ background: a.tone, color: a.ink ? "var(--ink)" : "var(--bone)" }}>
                <input type="checkbox" checked={on} onChange={() => toggle(p.i)} />
                <span className={s.tick} aria-hidden>{on && <Check />}</span>
                <span className={s.area}>{a.name}</span>
                <b>{p.title}</b>
                <span>{p.check}</span>
                <span className={s.why}>{p.why}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
