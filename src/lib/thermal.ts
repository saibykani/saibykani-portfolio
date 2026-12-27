/** Dark to bright, all in the site's one blue. */
export const IRONBOW: [number, number, number][] = [
  [10, 15, 28],
  [26, 42, 92],
  [36, 80, 184],
  [47, 98, 232],
  [91, 140, 255],
  [160, 195, 255],
  [247, 249, 252],
];

export function thermal(t: number): string {
  const x = Math.min(0.9999, Math.max(0, t)) * (IRONBOW.length - 1);
  const i = Math.floor(x);
  const f = x - i;
  const [a, b] = [IRONBOW[i], IRONBOW[i + 1]];
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(",")})`;
}

/** Small seeded generator, so server and client draw the same thing. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
