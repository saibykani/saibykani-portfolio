import { thermal } from "./thermal";

/** The four classic load tests, as the shape of the crowd over time (0..1 across, 0..1 high). */
export const LIMIT = 0.7; // where the system starts to give way
const ease = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const SHAPES: ((x: number) => number)[] = [
  (x) => 0.5 * ease(x / 0.22) * ease((1 - x) / 0.14) + Math.sin(x * 60) * 0.012,
  (x) => (0.16 + Math.floor(x * 6) * 0.145 + ease((x * 6) % 1 / 0.25) * 0.145 - 0.145) * ease((1 - x) / 0.05),
  (x) => 0.17 + 0.78 * Math.exp(-(((x - 0.46) / 0.055) ** 2)) + Math.sin(x * 70) * 0.01,
  (x) => (0.44 + Math.sin(x * 25) * 0.035 + x * 0.12) * ease(x / 0.07) * ease((1 - x) / 0.04),
];
export interface Shapes { show(i: number): void; play(on: boolean): void; destroy(): void }

/** Drawn like an engraving: a row of fine upright lines whose height is the crowd. A bright run sweeps across. */
export function createShapes(canvas: HTMLCanvasElement, opts: { seconds: number; still: boolean; done: () => void }): Shapes {
  const ctx = canvas.getContext("2d")!;
  const small = window.innerWidth < 760;
  const N = small ? 90 : 210;
  const now = new Float32Array(N);
  let W = 1, H = 1, shape = 0, run = 0, raf = 0, last = 0;
  let bits: { x: number; y: number; vx: number; vy: number; age: number; c: string }[] = [];
  const colours = Array.from({ length: 32 }, (_, i) => thermal(0.3 + (i / 31) * 0.62));
  const colour = (h: number) => colours[Math.min(31, Math.max(0, Math.floor((1 - h) * 31)))];

  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    const base = H - 2, top = H * 0.94, gap = W / N;
    const y = base - LIMIT * top;
    ctx.lineWidth = Math.max(1.5, gap * 0.5);
    ctx.lineCap = "round";
    const at = run * N;
    for (let i = 0; i < N; i++) {
      const h = Math.max(0.006, now[i]);
      const x = (i + 0.5) * gap;
      const behind = i <= at;
      const fresh = behind ? Math.exp(-(at - i) / 9) : 0;
      ctx.globalAlpha = behind ? 0.75 + fresh * 0.25 : 0.24;
      ctx.strokeStyle = behind ? (h > LIMIT ? "#dc4a5c" : fresh > 0.35 ? "#f5f8f3" : colour(h)) : "#e6efe6";
      ctx.beginPath();
      ctx.moveTo(x, base);
      ctx.lineTo(x, base - h * top * (1 + fresh * 0.05));
      ctx.stroke();
    }
    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = "#f6cb5c";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([2, 7]);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
    ctx.setLineDash([]);
    for (const b of bits) {
      ctx.globalAlpha = Math.max(0, 1 - b.age / 0.9);
      ctx.fillStyle = b.c;
      ctx.fillRect(b.x, b.y, 3.5, 3.5);
    }
    const i = Math.min(N - 1, Math.floor(at));
    if (run > 0 && run < 1) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#f5f8f3";
      ctx.beginPath();
      ctx.arc(at * gap, base - now[i] * top, 6, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  const loop = (t: number) => {
    raf = requestAnimationFrame(loop);
    if (small && t - last < 28) return;
    const dt = Math.min(0.06, last ? (t - last) / 1000 : 0.016);
    last = t;
    const f = SHAPES[shape];
    for (let i = 0; i < N; i++) now[i] += (f(i / (N - 1)) - now[i]) * Math.min(1, dt * (4 + (i % 7) * 0.5));
    run += dt / opts.seconds;
    const i = Math.min(N - 1, Math.floor(run * N));
    const h = now[i];
    // Past the limit, things break
    if (run < 1 && h > LIMIT && bits.length < 120)
      for (let k = 0; k < 2; k++) bits.push({ x: (i / N) * W, y: H - h * H * 0.94, vx: (Math.random() - 0.5) * 240, vy: -Math.random() * 160, age: 0, c: k ? "#dc4a5c" : "#f6cb5c" });
    for (const b of bits) {
      b.age += dt;
      b.vy += 480 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }
    bits = bits.filter((b) => b.age < 0.9);
    draw();
    if (run >= 1.12) opts.done();
  };
  const settle = () => {
    for (let i = 0; i < N; i++) now[i] = SHAPES[shape](i / (N - 1));
    run = 1;
    draw();
  };
  const size = () => {
    const dpr = small ? 1.5 : Math.min(devicePixelRatio || 1, 1.75);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (opts.still) settle();
    else draw();
  };
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  return {
    show(i) {
      shape = i;
      run = 0;
      if (opts.still) settle();
    },
    play(on) {
      cancelAnimationFrame(raf);
      last = 0;
      if (on && !opts.still) raf = requestAnimationFrame(loop);
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
    },
  };
}
