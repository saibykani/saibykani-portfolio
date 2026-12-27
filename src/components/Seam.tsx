import { seeded } from "@/lib/thermal";

/** Dunes of heat between two sections. Each layer drifts at its own speed as you scroll. */
export default function Seam({ stops, tall = false }: { stops: string[]; tall?: boolean }) {
  const from = stops[0];
  const to = stops[stops.length - 1];
  const layers = tall ? stops.slice(1) : [`color-mix(in oklab, ${from} 62%, ${to})`, `color-mix(in oklab, ${from} 30%, ${to})`, to];
  const rnd = seeded(stops.join("").length * 13 + layers.length);
  return (
    <div aria-hidden="true" className="seam" data-tall={tall || undefined} style={{ background: from }}>
      {layers.map((c, i) => {
        const y = () => Math.round(8 + rnd() * 34);
        const ys = [y(), y(), y(), y(), y()];
        const d = `M0 ${ys[0]}` + ys.slice(1).map((v, k) => `C${k * 25 + 12} ${ys[k]} ${k * 25 + 13} ${v} ${(k + 1) * 25} ${v}`).join("") + "V100H0Z";
        return (
          <svg key={i} viewBox="0 0 100 100" preserveAspectRatio="none" style={{ "--rise": `${Math.round(94 - (i / layers.length) * 80)}%`, "--from": `${(i % 2 ? -1 : 1) * (3 + i * 1.6)}%`, fill: c } as React.CSSProperties}>
            <path d={d} />
          </svg>
        );
      })}
    </div>
  );
}
