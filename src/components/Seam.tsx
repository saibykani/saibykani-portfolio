import { seeded } from "@/lib/thermal";

const COLS = 48;
const ROWS = 7;

/** Heatmap cells of the next section's colour, thickening downwards. */
export default function Seam({ from, to, seed }: { from: string; to: string; seed: number }) {
  const rnd = seeded(seed * 97);
  const layers = ["", "", ""];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const p = ((y + 0.6) / ROWS) ** 1.5;
      if (rnd() < p) layers[Math.min(2, Math.floor((1 - y / ROWS) * 2 + rnd()))] += `M${x} ${y}h1.02v1.02h-1.02z`;
    }
  }
  return (
    <svg className="seam" viewBox={`0 0 ${COLS} ${ROWS}`} style={{ background: from, fill: to }} shapeRendering="crispEdges" aria-hidden="true">
      <rect y={ROWS - 0.05} width={COLS} height="0.1" />
      {layers.map((d, i) => (
        <g key={i}><path d={d} /></g>
      ))}
    </svg>
  );
}
