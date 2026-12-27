const LINES = 15;

/**
 * One colour engraved into the next: fine wavy lines that thicken until they close up,
 * which is how a printing plate shades. Alternate lines slide apart as you scroll.
 */
export default function Seam({ from, to, tall = false }: { from: string; to: string; tall?: boolean }) {
  const line = (i: number) => {
    const k = (i + 1) / LINES;
    const y = 7 + (i / LINES) * 96;
    const thick = 0.35 + k ** 1.7 * 8.6;
    const wave = (x: number, lift: number) => y + lift + Math.sin(x * 0.105 + i * 0.42) * 3.4 * (1 - k * 0.55) + Math.sin(x * 0.043 - i * 0.3) * 2.6 * (1 - k * 0.55);
    const xs = Array.from({ length: 61 }, (_, n) => n * 4 - 20);
    const edge = (list: number[], lift: number) => list.map((x) => `${x} ${wave(x, lift).toFixed(2)}`).join("L");
    return `M${edge(xs, 0)}L${edge([...xs].reverse(), thick)}Z`;
  };
  return (
    <div aria-hidden="true" className="seam" data-tall={tall || undefined} style={{ background: `linear-gradient(${from} 97%, ${to} 97%)`, backgroundColor: from }}>
      {[0, 1].map((odd) => (
        <svg key={odd} viewBox="0 0 200 104" preserveAspectRatio="none" style={{ fill: to, "--from": odd ? "-4%" : "4%" } as React.CSSProperties}>
          <path d={Array.from({ length: LINES }, (_, i) => i).filter((i) => i % 2 === odd).map(line).join("")} />
        </svg>
      ))}
    </div>
  );
}
