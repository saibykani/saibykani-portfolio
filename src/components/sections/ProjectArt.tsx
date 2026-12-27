import { seeded, thermal } from "@/lib/thermal";
import s from "./ProjectArt.module.css";

/** One small moving scene per project, drawn in SVG and animated in CSS. */
export default function ProjectArt({ id }: { id: string }) {
  if (id === "psp") return <Routes />;
  if (id === "rwa") return <Homes />;
  if (id === "ppms") return <Giving />;
  return <FaceScan />;
}

/* Payments fanning in from merchants, through one switch, out to banks */
function Routes() {
  const ys = [40, 95, 150, 205, 260, 315, 370];
  return (
    <svg viewBox="0 0 480 410" className={s.svg} aria-hidden="true">
      {ys.map((y, i) => {
        const out = ys[(i * 3 + 2) % ys.length];
        const d = `M10 ${y}C130 ${y} 130 205 215 205H265C350 205 350 ${out} 470 ${out}`;
        return (
          <g key={y} fill="none" stroke={thermal(0.38 + i * 0.09)}>
            <path d={d} strokeWidth="2" opacity=".35" />
            <path d={d} strokeWidth="5" strokeLinecap="round" pathLength="100" className={s.packet} style={{ animationDelay: `${-i * 0.63}s`, animationDuration: `${3.4 + (i % 3) * 0.7}s` }} />
          </g>
        );
      })}
      <rect x="196" y="161" width="88" height="88" rx="16" fill="#f1ecff" />
      <path d="M219 206l15 15 28-31" fill="none" stroke="#07051a" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* Apartment blocks, windows lighting up through the evening */
function Homes() {
  const rnd = seeded(8);
  const blocks = [[14, 190, 4, 7], [134, 90, 5, 10], [280, 150, 4, 8], [396, 230, 3, 6]];
  return (
    <svg viewBox="0 0 480 410" className={s.svg} aria-hidden="true">
      {blocks.map(([x, y, cols, rows], b) => (
        <g key={b}>
          <rect x={x} y={y} width={cols * 26 + 10} height={420 - y} fill="#07051a" opacity=".55" rx="6" />
          {Array.from({ length: cols * rows }, (_, i) => {
            const on = rnd();
            return <rect key={i} x={x + 10 + (i % cols) * 26} y={y + 14 + Math.floor(i / cols) * 30} width="16" height="18" rx="2" fill={on > 0.3 ? thermal(0.68 + rnd() * 0.3) : "#5c2a2f"} className={on > 0.62 ? s.window : undefined} style={{ animationDelay: `${(-rnd() * 9).toFixed(2)}s` }} />;
          })}
        </g>
      ))}
    </svg>
  );
}

/* One gift spreading out to many people */
function Giving() {
  const dots: { x: number; y: number; r: number; k: number }[] = [];
  for (let ring = 1; ring <= 6; ring++)
    for (let i = 0; i < ring * 7; i++) {
      const a = (i / (ring * 7)) * Math.PI * 2 + ring * 0.3;
      dots.push({ x: Math.round((240 + Math.cos(a) * ring * 34) * 10) / 10, y: Math.round((205 + Math.sin(a) * ring * 34) * 10) / 10, r: 10 - ring, k: ring });
    }
  return (
    <svg viewBox="0 0 480 410" className={s.svg} aria-hidden="true">
      <circle cx="240" cy="205" r="20" fill="#f1ecff" />
      {dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={thermal(0.98 - d.k * 0.08)} className={s.ring} style={{ animationDelay: `${d.k * 0.22}s` }} />)}
    </svg>
  );
}

/* A face made of measuring points, with a scan line passing over it */
function FaceScan() {
  const pts: [number, number][] = [];
  for (let y = -6; y <= 6; y++)
    for (let x = -5; x <= 5; x++) {
      const w = y < 1 ? 5 : 5 - (y - 1) * 0.62;
      const top = y < -4 ? Math.abs(x) <= 3.4 + (y + 5) : true;
      if (Math.abs(x) <= w && top) pts.push([x, y]);
    }
  const feature = (x: number, y: number) =>
    (y === -1 && (Math.abs(x) === 2 || Math.abs(x) === 3)) || (x === 0 && y >= -1 && y <= 1) || (y === 3 && Math.abs(x) <= 1);
  return (
    <svg viewBox="0 0 480 410" className={s.svg} aria-hidden="true">
      <path d="M90 90V40h50M340 40h50v50M390 320v50h-50M140 370H90v-50" fill="none" stroke="#f1ecff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map(([x, y]) => <circle key={`${x},${y}`} cx={240 + x * 21} cy={200 + y * 22} r={feature(x, y) ? 8.5 : 4} fill={feature(x, y) ? "#ffd27d" : "#e889b4"} />)}
      <rect x="100" y="60" width="280" height="5" rx="2.5" fill="#7df3e1" className={s.scan} />
    </svg>
  );
}
