import { BINS } from "./terrain";
import { thermal } from "./thermal";

/**
 * The payment rush: customers (dots) arrive from the left, queue at servers (gates), and leave paid.
 * A real, if tiny, queue. The wait shown on screen is measured from the dots themselves.
 */
export const SCENES = [
  { arrivals: 14, gates: 3, rate: 7, seconds: 6 },
  { arrivals: 44, gates: 3, rate: 7, seconds: 9 },
  { arrivals: 44, gates: 9, rate: 13, seconds: 10 },
];
const BASE = 0.2; // seconds a payment takes with no queue
const GAP = 12;

interface Dot { x: number; y: number; vx: number; vy: number; gate: number; age: number; joined: number; paid: boolean; j: number; row: number }

/** What the crowd looks like right now, for the landscape and the counters. */
export interface Sample {
  waits: Float32Array;
  waiting: number;
  paidPerSecond: number;
  servers: number;
}
const SLOWEST = 5; // seconds at the right-hand edge of the landscape

export interface Rush {
  start(scene: number): void;
  play(on: boolean, visible?: boolean): void;
  destroy(): void;
}

export function createRush(canvas: HTMLCanvasElement, on: { wait: (s: number) => void; progress: (scene: number, p: number) => void; scene: (i: number) => void; sample: (s: Sample) => void }): Rush {
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const small = window.innerWidth < 760;
  // Glows are drawn once and stamped, which is far cheaper than blurring every dot
  const sprites = Array.from({ length: 13 }, (_, i) => glow(i === 12 ? "rgb(110,231,183)" : thermal(0.42 + i * 0.05)));
  let W = 1, H = 1, raf = 0, last = 0, scene = 0, t = 0, owed = 0, wait = BASE, shownAt = 0;
  let served = 0;
  let paidLog: { at: number; wait: number }[] = [];
  let clock = 0, sampledAt = 0, showing = true;
  let dots: Dot[] = [];
  let queues: Dot[][] = [];
  let ready: number[] = [];
  let flash: number[] = [];
  let open: number[] = []; // how far each gate has grown in, 0..1

  const gateX = () => W * (W < 700 ? 0.76 : 0.72);
  const gateY = (g: number) => ((g + 0.5) / SCENES[scene].gates) * H * 0.86 + H * 0.07;

  const setGates = (n: number) => {
    const waiting = queues.flat().sort((a, b) => a.joined - b.joined);
    queues = Array.from({ length: n }, () => []);
    ready = Array.from({ length: n }, (_, i) => i / n / 7);
    flash = new Array(n).fill(0);
    open = Array.from({ length: n }, () => 0);
    waiting.forEach((d, i) => {
      d.gate = i % n;
      queues[d.gate].push(d);
    });
  };

  const step = (dt: number) => {
    const s = SCENES[scene];
    t += dt;
    clock += dt;
    owed += s.arrivals * dt;
    while (owed >= 1) {
      owed--;
      const g = queues.reduce((best, q, i) => (q.length < queues[best].length ? i : best), Math.floor(Math.random() * s.gates));
      const d: Dot = { x: -10 - Math.random() * 40, y: H * (0.1 + Math.random() * 0.8), vx: 0, vy: 0, gate: g, age: 0, joined: performance.now() + t, paid: false, j: Math.random(), row: served++ };
      dots.push(d);
      queues[g].push(d);
    }
    const gx = gateX();
    const rows = Math.max(1, Math.floor((H * 0.8) / s.gates / GAP));
    queues.forEach((q, g) => {
      open[g] = Math.min(1, open[g] + dt * 2.5);
      flash[g] = Math.max(0, flash[g] - dt * 5);
      ready[g] -= dt;
      const first = q[0];
      if (ready[g] <= 0 && first && first.x > gx - GAP * 4) {
        q.shift();
        first.paid = true;
        first.vx = W * 0.32 + 120;
        ready[g] = 1 / s.rate;
        flash[g] = 1;
        // Time beyond the walk across the screen is time spent queueing
        const took = BASE + Math.max(0, first.age - 1.15);
        wait += (took - wait) * 0.08;
        paidLog.push({ at: clock, wait: took });
      }
      // Each customer keeps their row, so the crowd shuffles forward instead of jittering
      const ahead = new Array(rows).fill(0);
      q.forEach((d) => {
        const row = d.row % rows;
        const col = ahead[row]++;
        const lane = (row % 2 ? 1 : -1) * Math.ceil(row / 2);
        const tx = gx - 16 - col * GAP - (d.j - 0.5) * 5;
        const ty = gateY(g) + lane * GAP + (d.j - 0.5) * 5;
        const pull = Math.min(1, dt * 3.4);
        d.x += Math.min((tx - d.x) * pull, W * 1.1 * dt);
        d.y += (ty - d.y) * pull * 0.8;
      });
    });
    for (const d of dots) {
      d.age += dt;
      if (d.paid) {
        d.x += d.vx * dt;
        d.y += Math.sin(d.age * 4 + d.j * 9) * 14 * dt;
      }
    }
    let keep = 0;
    for (const d of dots) if (d.x < W + 20) dots[keep++] = d;
    dots.length = keep;
  };

  const draw = (fresh: boolean) => {
    ctx.globalCompositeOperation = "source-over";
    // Painting over with a little transparency leaves a trail behind moving dots
    ctx.fillStyle = fresh ? "#0d0730" : "rgba(13,7,48,.3)";
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    const gx = gateX();
    for (const d of dots) {
      const heat = d.paid ? 12 : Math.min(11, Math.floor(Math.max(0, d.age - 0.8) * 2.1));
      const size = d.paid ? 20 : 15;
      ctx.drawImage(sprites[heat], d.x - size / 2, d.y - size / 2, size, size);
    }
    ctx.globalCompositeOperation = "source-over";
    const tall = Math.min(74, (H * 0.62) / SCENES[scene].gates);
    queues.forEach((_, g) => {
      const h = tall * open[g];
      ctx.fillStyle = flash[g] > 0.4 ? "#7df3e1" : "#f1ecff";
      ctx.beginPath();
      ctx.roundRect(gx - 4, gateY(g) - h / 2, 8, h, 4);
      ctx.fill();
    });
  };

  const report = (now: number) => {
    if (now - shownAt < 200) return;
    shownAt = now;
    on.wait(wait);
    on.progress(scene, Math.min(1, t / SCENES[scene].seconds));
  };

  const sample = () => {
    if (clock - sampledAt < 0.2) return;
    sampledAt = clock;
    paidLog = paidLog.filter((p) => clock - p.at < 1);
    const waits = new Float32Array(BINS);
    // Each payment adds a soft bump at the time it took
    for (const p of paidLog) {
      const c = (Math.min(SLOWEST, p.wait + ((p.at * 997) % 1) * 0.25) / SLOWEST) * (BINS - 9) + 4;
      for (let i = Math.max(0, Math.floor(c - 6)); i < Math.min(BINS, c + 7); i++) waits[i] += Math.exp(-((i - c) ** 2) / 5);
    }
    const top = Math.max(9, ...waits);
    for (let i = 0; i < BINS; i++) waits[i] = (waits[i] / top) * Math.min(1, 0.35 + paidLog.length / 60);
    on.sample({ waits, waiting: queues.reduce((n, q) => n + q.filter((d) => d.age > 1.3).length, 0), paidPerSecond: paidLog.length, servers: SCENES[scene].gates });
  };

  const enter = (i: number) => {
    scene = i;
    t = 0;
    setGates(SCENES[i].gates);
    on.scene(i);
  };

  // Slow device: halve the frame rate and the pixels rather than stutter
  let lite = false;
  let slow = 0;
  let drawnAt = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (lite && now - drawnAt < 30) return;
    drawnAt = now;
    const gap = last ? now - last : 16;
    const dt = Math.min(0.06, gap / 1000);
    last = now;
    if (!lite) {
      slow = gap > 26 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 12) {
        lite = true;
        W = 0;
        size();
      }
    }
    step(dt);
    if (showing) draw(false);
    report(now);
    sample();
    if (t >= SCENES[scene].seconds) enter((scene + 1) % SCENES.length);
  };

  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || (w === W && h === H)) return;
    const dpr = lite ? 0.75 : small ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    W = w;
    H = h;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(true);
  };

  const run = (seconds: number) => {
    for (let i = 0; i < seconds * 40; i++) {
      step(1 / 40);
      sample();
    }
  };

  size();
  enter(0);
  const ro = new ResizeObserver(size);
  ro.observe(canvas);

  return {
    start(i) {
      dots = [];
      queues = [];
      paidLog = [];
      wait = BASE;
      owed = 0;
      if (i === 2) {
        // The fix only makes sense with the rush already queueing
        scene = 1;
        setGates(SCENES[1].gates);
        run(7);
      }
      enter(i);
      if (!raf) {
        run(i === 2 ? 6 : SCENES[i].seconds - 0.5);
        draw(true);
        on.wait(wait);
        on.progress(i, 1);
      }
    },
    play(go, visible = true) {
      showing = visible;
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
      if (go) raf = requestAnimationFrame(loop);
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
    },
  };
}

function glow(color: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, "#fff");
  g.addColorStop(0.18, color);
  g.addColorStop(0.42, color.replace("rgb(", "rgba(").replace(")", ",.35)"));
  g.addColorStop(1, color.replace("rgb(", "rgba(").replace(")", ",0)"));
  x.fillStyle = g;
  x.fillRect(0, 0, 32, 32);
  return c;
}
