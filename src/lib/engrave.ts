/**
 * Banknote engraving. Each band is a family of identical curves, every one turned a little further
 * than the last, so they weave into the rosettes printers use to make money hard to copy.
 */
export interface Band {
  /** radius, wobble and number of petals, as shares of the plate */
  r: number; amp: number; petals: number;
  /** a slower swell on top of the petals */
  swell?: number; lobes?: number;
  lines: number;
}
const PLATES: Band[][][] = [
  [
    [{ r: 0.83, amp: 0.13, petals: 12, lines: 16 }, { r: 0.42, amp: 0.16, petals: 7, swell: 0.05, lobes: 14, lines: 18 }],
    [{ r: 0.62, amp: 0.13, petals: 9, swell: 0.06, lobes: 18, lines: 18 }, { r: 0.18, amp: 0.1, petals: 5, lines: 12 }],
  ],
  [
    [{ r: 0.7, amp: 0.26, petals: 8, swell: 0.03, lobes: 24, lines: 26 }],
    [{ r: 0.88, amp: 0.08, petals: 20, lines: 10 }, { r: 0.34, amp: 0.2, petals: 6, lines: 20 }],
  ],
  [
    [{ r: 0.56, amp: 0.38, petals: 5, swell: 0.04, lobes: 15, lines: 34 }],
    [{ r: 0.8, amp: 0.16, petals: 15, swell: 0.03, lobes: 5, lines: 16 }],
  ],
];

export function engrave(canvas: HTMLCanvasElement, plate: number, layer: number, inks: [string, string], px: number) {
  canvas.width = canvas.height = px;
  const ctx = canvas.getContext("2d")!;
  const R = px / 2;
  ctx.translate(R, R);
  // Two inks blended across the plate, the way notes are printed
  const ink = ctx.createLinearGradient(-R, -R, R, R);
  ink.addColorStop(0.15, inks[0]);
  ink.addColorStop(0.85, inks[1]);
  ctx.strokeStyle = ink;
  ctx.lineWidth = px / 820;
  const STEPS = px > 800 ? 540 : 360;
  for (const b of PLATES[plate % PLATES.length][layer]) {
    for (let k = 0; k < b.lines; k++) {
      const phase = (k / b.lines) * Math.PI * 2;
      ctx.beginPath();
      for (let i = 0; i <= STEPS; i++) {
        const a = (i / STEPS) * Math.PI * 2;
        const r = (b.r + b.amp * Math.sin(a * b.petals + phase) + (b.swell ?? 0) * Math.cos(a * (b.lobes ?? 1) - phase)) * R * 0.985;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.stroke();
    }
  }
}
