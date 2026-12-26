"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Play } from "lucide-react";
import Heading from "@/components/Heading";
import { LIMIT_MS, ROWS, STEPS, latencyToRow, simulate, type Profile, type SimResult } from "@/lib/loadSim";
import { reducedMotion, thermal } from "@/lib/thermal";
import s from "./LoadTest.module.css";

const PROFILES: { id: Profile; name: string; what: string }[] = [
  { id: "load", name: "Load", what: "Climb to the target, then hold it there." },
  { id: "stress", name: "Stress", what: "Keep climbing until something gives." },
  { id: "spike", name: "Spike", what: "A sudden rush, then quiet again." },
  { id: "endurance", name: "Endurance", what: "Steady traffic for hours, while a memory leak eats capacity." },
];

function verdict(r: SimResult, profile: Profile): { ok: boolean; title: string; text: string } {
  if (r.brokeAt === null) return { ok: true, title: "It holds", text: `The slowest 5% stay under ${LIMIT_MS} ms for the whole run.` };
  const at = r.brokeAt < 0.03 ? "right at the start" : `${Math.round(r.brokeAt * 100)}% of the way in`;
  if (r.recovered) return { ok: false, title: "It buckles, then recovers", text: `The slowest 5% pass ${LIMIT_MS} ms ${at}. The queue drains once traffic drops.` };
  return {
    ok: false,
    title: "It breaks",
    text:
      profile === "endurance" && r.brokeAt > 0.25
        ? `Fine at first. The leak pushes it past ${LIMIT_MS} ms ${at}, which a short test would miss.`
        : `The slowest 5% pass ${LIMIT_MS} ms ${at} and stay there. It needs more servers.`,
  };
}

const fmt = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${Math.round(ms)} ms`);

export default function LoadTest() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [profile, setProfile] = useState<Profile>("spike");
  const [peak, setPeak] = useState(3);
  const [servers, setServers] = useState(6);
  const [run, setRun] = useState(0);
  const [seen, setSeen] = useState(false);
  const [done, setDone] = useState(false);
  const result = useMemo(() => simulate(profile, peak, servers), [profile, peak, servers]);
  const v = verdict(result, profile);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setSeen(true);
        io.disconnect();
      }
    }, { threshold: 0.3 });
    io.observe(canvas.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!seen) return;
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let W = 0, H = 0, raf = 0, start = 0, shown = 0;
    const duration = reducedMotion() ? 0 : 2200;

    const cell = (i: number) => {
      const cw = W / STEPS, ch = H / ROWS;
      for (let r = 0; r < ROWS; r++) {
        ctx.fillStyle = thermal(result.heat[i][r] * 0.97 + 0.03);
        ctx.fillRect(i * cw + 0.5, H - (r + 1) * ch + 0.5, cw - 1, ch - 1);
      }
    };
    // Only new columns are painted each frame; the line is drawn over them at the end of the pass.
    const paint = (to: number, full: boolean) => {
      if (full) {
        ctx.clearRect(0, 0, W, H);
        shown = 0;
      }
      for (let i = Math.max(0, shown - 1); i < to; i++) cell(i);
      const y = H - latencyToRow(LIMIT_MS) * H;
      ctx.strokeStyle = "rgba(247,239,230,.9)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "#6ee7b7";
      ctx.lineWidth = 2.5;
      ctx.lineJoin = "round";
      ctx.beginPath();
      for (let i = Math.max(0, shown - 2); i < to; i++) {
        const px = (i + 0.5) * (W / STEPS), py = H - latencyToRow(result.p95[i]) * H;
        if (i === Math.max(0, shown - 2)) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      shown = to;
    };
    const size = () => {
      W = c.clientWidth;
      H = c.clientHeight;
      c.width = W * dpr;
      c.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    setDone(duration === 0);
    const tick = (t: number) => {
      start ||= t;
      const k = duration ? Math.min(1, (t - start) / duration) : 1;
      const to = Math.max(1, Math.round(k * STEPS));
      if (to !== shown) paint(to, shown === 0);
      if (k < 1) raf = requestAnimationFrame(tick);
      else setDone(true);
    };
    raf = requestAnimationFrame(tick);
    const ro = new ResizeObserver(() => {
      if (c.clientWidth === W && c.clientHeight === H) return;
      const keep = Math.max(1, shown);
      size();
      paint(keep, true);
    });
    ro.observe(c);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [result, run, seen]);

  return (
    <section className={`section ${s.section}`} id="performance">
      <div className="wrap">
        <Heading lines={["Find the limit", "before they do."]} />
        <p className="lede" data-reveal>
          Every column is a moment and every cell is how many requests took that long. Hotter means more. Choose a test, set the traffic, and see if the servers hold.
        </p>

        <div className={s.rig}>
          <div className={s.controls}>
            <div className={s.tabs} role="group" aria-label="Type of test">
              {PROFILES.map((p) => (
                <button key={p.id} type="button" aria-pressed={profile === p.id} onClick={() => setProfile(p.id)}>{p.name}</button>
              ))}
            </div>
            <p className={s.what}>{PROFILES.find((p) => p.id === profile)!.what}</p>
            <div>
              <div className={s.row}><label htmlFor="peak">Peak traffic</label><output>{peak.toFixed(1)}<span className="x">×</span></output></div>
              <input id="peak" type="range" min={1} max={4} step={0.1} aria-valuetext={`${peak.toFixed(1)} times normal`} value={peak} onChange={(e) => setPeak(+e.target.value)} />
            </div>
            <div>
              <div className={s.row}><label htmlFor="servers">Servers</label><output>{servers}</output></div>
              <input id="servers" type="range" min={3} max={14} step={1} value={servers} onChange={(e) => setServers(+e.target.value)} />
            </div>
            <button type="button" className="btn" onClick={() => setRun((r) => r + 1)}><Play aria-hidden /> Run again</button>
          </div>

          <div className={s.chart}>
            <div className={s.plot}>
              <span className={s.yTop}>6 s</span>
              <span className={s.yLimit} style={{ bottom: `${latencyToRow(LIMIT_MS) * 100}%` }}>500 ms limit</span>
              <span className={s.yBottom}>30 ms</span>
              <canvas ref={canvas} role="img" aria-label={`Latency heatmap. ${v.title}. ${v.text}`} />
            </div>
            <div className={s.legend}><span><i /> slowest 5% of requests</span><span>time →</span></div>
          </div>

          <div className={s.result} data-ok={v.ok} data-done={done}>
            <p className="sr" role="status">{done ? `${v.title}. ${v.text}` : ""}</p>
            <div className={s.verdict}>
              <h3>{done ? v.title : "Running…"}</h3>
              <p>{done ? v.text : "Sending traffic."}</p>
            </div>
            <dl>
              <div><dt>worst slow response</dt><dd>{done ? fmt(result.worstP95) : "–"}</dd></div>
              <div><dt>requests lost</dt><dd>{done ? `${(result.errorRate * 100).toFixed(result.errorRate && result.errorRate < 0.1 ? 1 : 0)}%` : "–"}</dd></div>
            </dl>
          </div>
          <p className={s.foot}>A small queueing model running in your browser, not data from a real system.</p>
        </div>

        <div className={s.real}>
          <p data-reveal>On real payment systems I do this with <b>Apache JMeter</b> in a distributed setup, running UPI and card traffic at <b>two to three times peak</b>.</p>
          <p data-reveal style={{ "--i": 1 } as React.CSSProperties}>Then I read the <b>Grafana dashboards</b> and application logs to find what gave way: a database lock, a memory leak, a service about to miss its SLA.</p>
        </div>
      </div>
    </section>
  );
}
