
export const BINS = 56; // slots from fastest to slowest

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
  /** Drops extra people into the crowd, at a point on the canvas if given. */
  surge(x?: number, y?: number): void;
  play(on: boolean, visible?: boolean): void;
  destroy(): void;
}

export function createRush(canvas: HTMLCanvasElement, on: { wait: (s: number) => void; progress: (scene: number, p: number) => void; scene: (i: number) => void; sample: (s: Sample) => void }): Rush {
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const small = window.innerWidth < 760;
  // Glows are drawn once and stamped, which is far cheaper than blurring every dot
  const sprites = Array.from({ length: 13 }, (_, i) => i === 12 ? coin() : glow(waiting(i / 11)));
  let W = 1, H = 1, raf = 0, last = 0, scene = 0, t = 0, owed = 0, wait = BASE, shownAt = 0;
  let served = 0;
  let paidLog: { at: number; wait: number }[] = [];
  let rings: { x: number; y: number; age: number; life: number; size: number; color: string }[] = [];
  let sparks: { x: number; y: number; vx: number; vy: number; age: number }[] = [];
  let front = -1; // the shockwave crossing the screen when the rush lands
  let heat = 0; // 0 calm, 1 overwhelmed: tints the whole scene
  let clock = 0, sampledAt = 0, showing = true;
  let dots: Dot[] = [];
  let queues: Dot[][] = [];
  let ready: number[] = [];
  let flash: number[] = [];
  let open: number[] = []; // how far each gate has grown in, 0..1

  const gateX = () => W * (W < 700 ? 0.76 : 0.72);
  const height = () => Math.min(96, (H * 0.7) / SCENES[scene].gates);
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
        if (rings.length < 40) rings.push({ x: gx + 14, y: gateY(g), age: 0, life: 0.5, size: 34, color: "95,214,160" });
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
    heat += (Math.min(1, Math.max(0, wait - 0.6) / 3.2) - heat) * Math.min(1, dt * 2);
    if (front >= 0) {
      front += dt * 0.95;
      if (front > 1.3) front = -1;
    }
    // Overloaded machines throw sparks
    queues.forEach((q, g) => {
      if (q.length > 26 && sparks.length < 90 && Math.random() < dt * 9)
        for (let i = 0; i < 5; i++) sparks.push({ x: gx + 12, y: gateY(g) - height() / 2, vx: (Math.random() - 0.4) * 190, vy: -60 - Math.random() * 170, age: 0 });
    });
    for (const p of sparks) {
      p.age += dt;
      p.vy += 420 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    sparks = sparks.filter((p) => p.age < 0.8);
    for (const o of rings) o.age += dt;
    rings = rings.filter((o) => o.age < o.life);
    let keep = 0;
    for (const d of dots) if (d.x < W + 20) dots[keep++] = d;
    dots.length = keep;
  };

  const draw = (fresh: boolean) => {
    ctx.globalCompositeOperation = "source-over";
    // Painting over with a little transparency leaves a trail behind moving dots
    ctx.fillStyle = `rgba(${Math.round(10 + heat * 36)},${Math.round(15 + heat * 2)},28,${fresh ? 1 : 0.3})`;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    const gx = gateX();
    if (front >= 0) {
      // A bow wave: one bright curve, one soft one behind it
      const r = W * (0.35 + front);
      for (const [wide, alpha, lag] of [[2.5, 0.5, 0], [16, 0.05, 14]]) {
        ctx.lineWidth = wide;
        ctx.strokeStyle = `rgba(255,196,107,${alpha * Math.min(1, (1.3 - front) * 2)})`;
        ctx.beginPath();
        ctx.arc(-W * 0.35, H / 2, r - lag, -0.9, 0.9);
        ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = "source-over"; // keeps each dot's own colour when they crowd together
    for (const d of dots) {
      const hot = d.paid ? 12 : Math.min(11, Math.floor(Math.max(0, d.age - 0.8) * 2.1));
      const size = d.paid ? 22 : 15;
      ctx.drawImage(sprites[hot], d.x - size / 2, d.y - size / 2, size, size);
    }
    ctx.globalCompositeOperation = "lighter";
    ctx.lineWidth = 2;
    for (const o of rings) {
      const k = Math.max(0, o.age / o.life);
      ctx.strokeStyle = `rgba(${o.color},${(1 - k) * 0.7})`;
      ctx.beginPath();
      ctx.arc(o.x, o.y, Math.max(0, 4 + o.size * (1 - (1 - k) ** 3)), 0, 7);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
    const tall = height();
    const wide = small ? 20 : 30;
    queues.forEach((q, g) => {
      const load = Math.min(1, q.length / 34);
      const h = tall * open[g];
      // A machine under strain shakes
      const x = gx - 2 + (load > 0.75 ? Math.sin(clock * 70 + g) * 1.6 : 0);
      const y = gateY(g) - h / 2;
      ctx.fillStyle = "#18223a";
      ctx.strokeStyle = flash[g] > 0.4 ? "#5fd6a0" : "#eef1f6";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, y, wide, h, 5);
      ctx.fill();
      ctx.stroke();
      // Its load, as a stack of lights
      const slots = Math.max(3, Math.floor((h - 8) / 8));
      for (let i = 0; i < slots; i++) {
        const lit = i / slots < 0.12 + load * 0.95;
        ctx.fillStyle = lit ? (i / slots > 0.7 ? "#ff6b5e" : i / slots > 0.45 ? "#ffc46b" : "#8ab4ff") : "rgba(238,241,246,.13)";
        ctx.fillRect(x + 5, y + h - 9 - i * 8, wide - 10, 4);
      }
    });
    ctx.fillStyle = "#ffc46b";
    for (const p of sparks) {
      ctx.globalAlpha = 1 - p.age / 0.8;
      ctx.fillRect(p.x, p.y, 3, 3);
    }
    ctx.globalAlpha = 1;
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
    if (i === 1) front = 0;
    // New machines announce themselves
    if (i === 2) for (let g = 0; g < SCENES[2].gates; g++) rings.push({ x: gateX() + 14, y: gateY(g), age: 0, life: 1.1, size: 120, color: "95,214,160" });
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
    surge(x = W * 0.2, y = H * 0.5) {
      if (dots.length > 900) return;
      rings.push({ x, y, age: 0, life: 0.9, size: 150, color: "255,196,107" }, { x, y, age: -0.12, life: 0.9, size: 90, color: "255,157,77" });
      for (let i = 0; i < 60; i++) {
        const g = i % queues.length;
        const a = Math.random() * 7, far = Math.sqrt(Math.random()) * 70;
        const d: Dot = { x: Math.min(gateX() - 30, x + Math.cos(a) * far), y: y + Math.sin(a) * far, vx: 0, vy: 0, gate: g, age: 0.4, joined: performance.now() + t, paid: false, j: Math.random(), row: served++ };
        dots.push(d);
        queues[g].push(d);
      }
    },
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

/** Cool blue on arrival, then saffron, orange and red the longer they stand there. */
function waiting(k: number) {
  const stops = [[122, 164, 255], [255, 196, 107], [255, 157, 77], [255, 90, 79]];
  const x = Math.min(2.999, k * 3), i = Math.floor(x);
  return `rgb(${stops[i].map((v, n) => Math.round(v + (stops[i + 1][n] - v) * (x - i))).join(",")})`;
}

/** A paid customer turns into a coin. */
function coin() {
  const c = document.createElement("canvas");
  c.width = c.height = 48;
  const x = c.getContext("2d")!;
  x.fillStyle = "#5fd6a0";
  x.beginPath();
  x.arc(24, 24, 19, 0, 7);
  x.fill();
  x.fillStyle = "#0a0f1c";
  x.font = "700 27px Jost, system-ui, sans-serif";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText("\u20b9", 24, 26);
  return c;
}

function glow(color: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, "#fff");
  g.addColorStop(0.12, color);
  g.addColorStop(0.3, color);
  g.addColorStop(0.42, color.replace("rgb(", "rgba(").replace(")", ",.35)"));
  g.addColorStop(1, color.replace("rgb(", "rgba(").replace(")", ",0)"));
  x.fillStyle = g;
  x.fillRect(0, 0, 32, 32);
  return c;
}
