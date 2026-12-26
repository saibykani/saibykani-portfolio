import { seeded } from "./thermal";

/**
 * A small queueing model behind the load-test demo. Requests arrive at a rate set by the
 * profile, a fixed pool of servers drains them, and whatever is left waits. Waiting is latency.
 */
export type Profile = "load" | "stress" | "spike" | "endurance";

export const STEPS = 96;
export const ROWS = 26;
export const LIMIT_MS = 500;
const MIN_MS = 30;
const MAX_MS = 6000;
const TIMEOUT_MS = 5000;
const STEP_MS = 250;
const SPREAD = 0.3;
const PER_SERVER = 25; // requests one server finishes per step
const NORMAL = 78; // requests per step at 1x

export const latencyToRow = (ms: number) =>
  Math.min(1, Math.max(0, Math.log(ms / MIN_MS) / Math.log(MAX_MS / MIN_MS)));

function shape(profile: Profile, x: number, peak: number): number {
  switch (profile) {
    case "load":
      return 1 + (peak - 1) * Math.min(1, x / 0.3);
    case "stress":
      return 0.6 + (peak - 0.6) * x;
    case "spike":
      return x > 0.36 && x < 0.52 ? peak : 0.8;
    case "endurance":
      return 0.75 * peak;
  }
}

export interface SimResult {
  /** heat[step][row], 0..1 */
  heat: number[][];
  p95: number[];
  worstP95: number;
  errorRate: number;
  brokeAt: number | null;
  recovered: boolean;
}

export function simulate(profile: Profile, peak: number, servers: number): SimResult {
  const rnd = seeded(17 + servers * 31 + Math.round(peak * 10));
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());
  const heat: number[][] = [];
  const p95: number[] = [];
  let queue = 0;
  let total = 0;
  let failed = 0;

  for (let i = 0; i < STEPS; i++) {
    const x = i / (STEPS - 1);
    // Endurance runs lose capacity slowly, the way a memory leak eats a service.
    const leak = profile === "endurance" ? 1 - 0.38 * x : 1;
    const capacity = servers * PER_SERVER * leak;
    const arrivals = NORMAL * shape(profile, x, peak);
    queue = Math.max(0, queue + arrivals - capacity);
    // Clients give up at the timeout, so the queue cannot grow forever.
    const maxQueue = (capacity * TIMEOUT_MS) / STEP_MS;
    let lost = 0;
    if (queue > maxQueue) {
      lost = queue - maxQueue;
      queue = maxQueue;
    }
    const busy = Math.min(0.97, arrivals / capacity);
    const mean = 60 + 38 * (busy / (1 - busy)) ** 0.75 + (queue / capacity) * STEP_MS;

    // Response times are lognormal around the mean, so the slowest 5% has an exact value.
    p95.push(Math.min(TIMEOUT_MS, mean * Math.exp(1.645 * SPREAD)));
    const z = Math.log(TIMEOUT_MS / mean) / SPREAD;
    const timedOut = 1 / (1 + Math.exp(1.702 * z));
    failed += Math.min(arrivals, lost + arrivals * timedOut);
    total += arrivals;

    // Random samples only colour the heatmap; they never decide the verdict.
    const rows = new Array(ROWS).fill(0);
    for (let k = 0; k < 90; k++) {
      const ms = Math.min(TIMEOUT_MS, mean * Math.exp(gauss() * SPREAD));
      rows[Math.min(ROWS - 1, Math.floor(latencyToRow(ms) * ROWS))]++;
    }
    const volume = Math.min(1, 0.45 + arrivals / (NORMAL * 5));
    heat.push(rows.map((n) => Math.min(1, (n / 24) * volume)));
  }

  const broke = p95.findIndex((v) => v > LIMIT_MS);
  return {
    heat,
    p95,
    worstP95: Math.max(...p95),
    errorRate: Math.min(1, failed / total),
    brokeAt: broke === -1 ? null : broke / (STEPS - 1),
    recovered: p95[STEPS - 1] <= LIMIT_MS,
  };
}
