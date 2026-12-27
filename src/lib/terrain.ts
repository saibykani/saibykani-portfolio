import { BINS } from "./rush";

/**
 * Flat stand-in for the 3D city (city.ts) on devices without WebGL. Each ridge is one moment: left is a fast payment, right is a slow one,
 * and height is how many people had that wait. New ridges appear at the front and drift back.
 */

export interface Terrain {
  push(bins: Float32Array): void;
  play(on: boolean): void;
  destroy(): void;
}

export function createTerrain(canvas: HTMLCanvasElement): Terrain {
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const small = window.innerWidth < 760;
  const ROWS = small ? 20 : 34;
  const EVERY = small ? 33 : 0; // phones draw at 30 frames a second
  const rows: Float32Array[] = Array.from({ length: ROWS + 1 }, () => new Float32Array(BINS));
  let W = 1, H = 1, raf = 0, last = 0, bornAt = 0, gapMs = 200;
  let ink: CanvasGradient, body: CanvasGradient;

  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || (w === W && h === H)) return;
    const dpr = small ? 1.25 : Math.min(window.devicePixelRatio || 1, 1.5);
    W = w;
    H = h;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ink = ctx.createLinearGradient(-W / 2, 0, W / 2, 0);
    for (const [p, c] of [[0, "#5b8cff"], [0.3, "#eef1f6"], [0.55, "#ffc46b"], [0.8, "#ff8370"], [1, "#ff5a4f"]] as const) ink.addColorStop(p, c);
    body = ctx.createLinearGradient(0, -H * 0.55, 0, 8);
    body.addColorStop(0, "#234a9e");
    body.addColorStop(0.55, "#18223a");
    body.addColorStop(1, "#0a0f1c");
    draw(1);
  };

  const draw = (k: number) => {
    ctx.fillStyle = "#0a0f1c";
    ctx.fillRect(0, 0, W, H);
    ctx.lineJoin = "round";
    const tall = H * (small ? 0.36 : 0.5);
    for (let r = ROWS; r >= 0; r--) {
      const z = Math.min(1, Math.max(0, (r - 1 + k) / ROWS)); // 0 at the front, 1 at the horizon
      const near = 1 - z;
      const scale = 0.5 + 0.58 * near;
      const row = rows[r];
      const grow = r === 0 ? k : 1;
      ctx.save();
      ctx.translate(W / 2, H * (small ? 0.55 + 0.36 * near ** 1.35 : 0.36 + 0.57 * near ** 1.35));
      ctx.scale(scale, scale);
      ctx.beginPath();
      ctx.moveTo(-W / 2, 0);
      let px = -W / 2, py = -row[0] * tall * grow;
      ctx.lineTo(px, py);
      for (let i = 1; i < BINS; i++) {
        const x = (i / (BINS - 1) - 0.5) * W, y = -row[i] * tall * grow;
        ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
        px = x;
        py = y;
      }
      ctx.lineTo(W / 2, 0);
      ctx.globalAlpha = Math.min(1, 0.25 + near * 1.4);
      ctx.fillStyle = body;
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1 + near * 1.5;
      ctx.stroke();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  };

  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (now - last < EVERY - 4) return;
    last = now;
    draw(Math.min(1, (now - bornAt) / gapMs));
  };

  size();
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  return {
    push(bins) {
      const row = rows.pop()!;
      row.set(bins);
      rows.unshift(row);
      const now = performance.now();
      if (bornAt) gapMs = Math.min(400, Math.max(120, now - bornAt));
      bornAt = now;
      if (!raf) draw(1);
    },
    play(on) {
      cancelAnimationFrame(raf);
      raf = 0;
      if (on) raf = requestAnimationFrame(loop);
      else draw(1);
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
    },
  };
}
