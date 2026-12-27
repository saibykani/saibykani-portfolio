"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { reducedMotion } from "@/lib/thermal";
import s from "./AiWall.module.css";

const v = (o: Record<string, string | number>) => o as React.CSSProperties;
const GH = "https://github.com/saibykani/";

/* ---- one small moving picture per app ---- */
const Shot = ({ src }: { src: string }) => (
  <div className={s.shot}><Image src={src} alt="" width={1280} height={800} sizes="(max-width: 60rem) 85vw, 44rem" /></div>
);
const Approve = () => (
  <div className={s.flow}><span>Notes</span><i /><span>AI draft</span><i /><b><Check /></b><i /><span>Jira</span></div>
);
const Rings = () => (
  <svg viewBox="-110 -110 220 220" className={s.rings}>
    {[["#f5a653", 92, 0.78], ["#f6cb5c", 70, 0.62], ["#8fe3c0", 48, 0.86]].map(([c, r, p], i) => (
      <g key={i} fill="none" strokeWidth="15" strokeLinecap="round" transform="rotate(-90)">
        <circle r={r} stroke={c as string} opacity=".2" /><circle r={r} stroke={c as string} pathLength="1" style={v({ "--p": p, "--k": i })} />
      </g>
    ))}
    <rect x="-100" y="-1.5" width="200" height="3" rx="1.5" fill="#e6efe6" className={s.scan} />
  </svg>
);
const Dial = () => (
  <svg viewBox="-110 -110 220 220" className={s.dial}>
    <rect x="-100" y="-100" width="200" height="200" rx="34" fill="#146170" /><rect x="-86" y="-86" width="172" height="172" rx="24" fill="none" stroke="#8fe3c0" strokeWidth="3" opacity=".5" />
    <g className={s.spin}>
      <circle r="60" fill="#e6efe6" />
      {Array.from({ length: 24 }, (_, i) => <rect key={i} x="-1.5" y="-55" width="3" height={i % 6 ? 8 : 14} rx="1.5" fill="#0a1a1c" transform={`rotate(${i * 15})`} />)}
      <rect x="-6" y="-34" width="12" height="68" rx="6" fill="#146170" /><rect x="-34" y="-6" width="68" height="12" rx="6" fill="#146170" />
    </g>
  </svg>
);
const LEADS: [number, number, number][] = [[-62, -38, 8], [48, -58, 11], [72, 22, 7], [-28, 60, 10], [30, 44, 6], [-80, 26, 6], [-14, -74, 6], [8, -30, 7]];
const Radar = () => (
  <svg viewBox="-110 -110 220 220" className={s.radar}>
    <defs><linearGradient id="sweep"><stop stopColor="#f6cb5c" stopOpacity="0" /><stop offset="1" stopColor="#f6cb5c" stopOpacity=".75" /></linearGradient></defs>
    {[34, 66, 98].map((r) => <circle key={r} r={r} fill="none" stroke="#e6efe6" strokeOpacity=".28" strokeWidth="1.5" />)}
    <g className={s.sweep}><path d="M0 0L0 -98A98 98 0 0 0 -69 -69Z" fill="url(#sweep)" /><path d="M0 0V-98" stroke="#f6cb5c" strokeWidth="2.5" /></g>
    {LEADS.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#e6efe6" style={v({ "--t": ((Math.atan2(x, -y) / (Math.PI * 2) + 1) % 1).toFixed(3) })} />)}
  </svg>
);

interface App { name: string; line: string; text: string; status: string; tone: string; ink?: boolean; art: ReactNode; links: [string, string][] }
const APPS: App[] = [
  { name: "SaigeAI", line: "Job search", tone: "#e6efe6", ink: true, status: "Live", art: <Shot src="/app-saige-ai.webp" />,
    text: "Finds jobs, matches them to you and tailors your résumé. It may only use facts from your verified profile: if it can’t trace a claim, the claim is blocked.",
    links: [["Open the app", "https://saige-ai.vercel.app"], ["Code", GH + "SaigeAI"]] },
  { name: "Saige-Prep", line: "Learn testing", tone: "#0a4f63", status: "Live", art: <Shot src="/app-saige-prep.webp" />,
    text: "A free place to learn testing, from first bug to AI engineering: 268 lessons, practice labs, mock tests and interview practice.",
    links: [["Start learning", "https://saige-prep.vercel.app"], ["Code", GH + "Saige-Prep"]] },
  { name: "Saige QA AI", line: "QA helper", tone: "#0f3a55", status: "Live demo", art: <Approve />,
    text: "Reads requirements from Spira, writes test cases and drafts bug reports. Vague steps get flagged, and nothing is sent until a person approves it.",
    links: [["Try the demo", "https://touqa-ai.vercel.app"], ["Code", GH + "TouQA-AI"]] },
  { name: "Saige Fit", line: "Food and fitness", tone: "#8a2b3c", status: "In testing, not released yet", art: <Rings />,
    text: "Built to recognise a meal from a photo. AI names the food, but the calories always come from a database, never from a guess. Its backend has 442 automated tests.",
    links: [["Code", GH + "Saige-Fit"]] },
  { name: "Saige Vault", line: "Private documents", tone: "#124a5e", status: "Live, AI search is next", art: <Dial />,
    text: "One private place for payslips, certificates and IDs. Upload, organise, tag and preview them, with web, iPhone and Android sharing one backend.",
    links: [["Open the app", "https://saigevault.vercel.app"], ["Code", GH + "SaigeVault"]] },
  { name: "Leadex AI", line: "Finding customers", tone: "#1c4a45", status: "Early build", art: <Radar />,
    text: "A platform for finding and qualifying business leads. Accounts, workspaces and roles come first; AI research and voice calls are on the roadmap.",
    links: [["Code", GH + "Leadex-AI"]] },
];
const SECONDS = 7;

/** Six tall panels. One is open at a time, and they take turns until you choose. */
export default function AiWall() {
  const root = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(0);
  const [seen, setSeen] = useState(false);
  const [held, setHeld] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    setStill(reducedMotion());
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    // On phones the panels are stacked, and moving them would shift the page under a reader's thumb
    if (!seen || held || still || window.innerWidth < 960) return;
    const t = setTimeout(() => setOpen((o) => (o + 1) % APPS.length), SECONDS * 1000);
    return () => clearTimeout(t);
  }, [open, seen, held, still]);

  return (
    <ul
      className={s.wall}
      ref={root}
      data-live="off"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      {APPS.map((a, i) => {
        const on = i === open;
        return (
          <li key={a.name} className={s.panel} data-open={on || undefined} style={{ background: a.tone, color: a.ink ? "var(--ink)" : "var(--bone)" }}>
            <h3><button type="button" aria-expanded={on} aria-controls={`app-${i}`} onClick={() => setOpen(i)}><b>{a.name}</b><span>{a.line}</span></button></h3>
            <div className={s.inside} id={`app-${i}`} inert={!on}>
              <div>
                <div className={s.art} aria-hidden="true">{on && a.art}</div>
                <div className={s.copy}>
                  <p className={s.status}>{a.status}</p>
                  <p>{a.text}</p>
                  <p className={s.links}>{a.links.map(([label, href]) => <a key={label} href={href} target="_blank" rel="noreferrer">{label}<span className="sr"> for {a.name}</span> <ArrowUpRight size={18} aria-hidden /></a>)}</p>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
