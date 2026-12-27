"use client";

import { useEffect, useRef, useState } from "react";
import { Bug as BugIcon, Check, Play, Wrench, X } from "lucide-react";
import Engraving from "@/components/Engraving";
import Heading from "@/components/Heading";
import { CHECK_NAMES, mapPage, plantBug, runChecks, type Bug, type Outcome, type PageMap } from "@/lib/selfTest";
import { reducedMotion } from "@/lib/thermal";
import s from "./SelfTest.module.css";

const SWEEP = 3600; // ms for the beam to cross the page

export default function SelfTest() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const map = useRef<PageMap | null>(null);
  const bad = useRef<Set<Element>>(new Set());
  const beam = useRef(-1); // 0..1 while sweeping, 2 when finished
  const paint = useRef<() => void>(() => {});
  const bug = useRef<Bug | null>(null);
  const run = useRef(0);
  const [story, setStory] = useState<string | null>(null);
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  const [shown, setShown] = useState(0);
  const [phase, setPhase] = useState<"idle" | "running" | "done">("idle");

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    let raf = 0;
    paint.current = () => {
      const W = c.clientWidth, H = c.clientHeight, m = map.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (c.width !== Math.round(W * dpr)) {
        c.width = Math.round(W * dpr);
        c.height = Math.round(H * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#0a1a1c";
      ctx.fillRect(0, 0, W, H);
      if (!m) return;
      for (const b of m.bands) {
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x * W, 0, b.w * W + 1, H);
      }
      ctx.fillStyle = "rgba(10,26,28,.5)";
      ctx.fillRect(0, 0, W, H);
      const at = beam.current;
      const pulse = 0.6 + 0.4 * Math.sin(performance.now() / 170);
      for (const k of m.cells) {
        const passed = at >= k.x;
        const x = k.x * W, y = 10 + k.y * (H - 20), w = Math.max(1.6, k.w * W - 1), h = Math.max(2, k.h * (H - 20) - 2);
        if (passed && bad.current.has(k.el)) continue;
        const fresh = at <= 1 ? Math.max(0, 1 - (at - k.x) * 14) : 0;
        ctx.fillStyle = passed ? (fresh > 0.05 ? `rgba(230,239,230,${0.45 + fresh * 0.55})` : "rgba(143,227,192,.62)") : "rgba(245,248,243,.26)";
        ctx.fillRect(x, y, w, h);
      }
      for (const k of m.cells) {
        if (at < k.x || !bad.current.has(k.el)) continue;
        const x = k.x * W + (k.w * W) / 2, y = 10 + (k.y + k.h / 2) * (H - 20);
        ctx.strokeStyle = `rgba(245,166,83,${pulse})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, 12 + pulse * 7, 0, 7);
        ctx.stroke();
        ctx.fillStyle = "#f5a653";
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, 7);
        ctx.fill();
      }
      if (at >= 0 && at <= 1) {
        const x = at * W;
        const g = ctx.createLinearGradient(x - 130, 0, x, 0);
        g.addColorStop(0, "rgba(243,154,62,0)");
        g.addColorStop(1, "rgba(246,203,92,.5)");
        ctx.fillStyle = g;
        ctx.fillRect(x - 130, 0, 130, H);
        ctx.fillStyle = "#e6efe6";
        ctx.fillRect(x - 1.5, 0, 3, H);
      }
    };
    const first = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      first.disconnect();
      map.current = mapPage(section.current!);
      paint.current();
    }, { rootMargin: "200px 0px" });
    first.observe(c);
    // A found bug keeps pulsing while it is on screen
    let seen = false;
    const loop = () => {
      if (seen && bad.current.size && beam.current > 1) paint.current();
      raf = requestAnimationFrame(loop);
    };
    const view = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (seen && !reducedMotion()) raf = requestAnimationFrame(loop);
    });
    view.observe(c);
    const ro = new ResizeObserver(() => {
      if (map.current) map.current = mapPage(section.current!);
      paint.current();
    });
    ro.observe(c);
    return () => {
      run.current++;
      bug.current?.fix();
      cancelAnimationFrame(raf);
      first.disconnect();
      view.disconnect();
      ro.disconnect();
    };
  }, []);

  const start = async () => {
    const id = ++run.current;
    setPhase("running");
    setShown(0);
    bad.current = new Set();
    map.current = mapPage(section.current!);
    beam.current = 0;
    paint.current();
    const results = runChecks();
    let ready: Outcome[] | null = null;
    results.then((r) => {
      if (id !== run.current) return;
      ready = r;
      setOutcomes(r);
      bad.current = new Set(r.flatMap((o) => o.bad));
    });
    const finish = () => {
      beam.current = 2;
      paint.current();
      setShown(CHECK_NAMES.length);
      setPhase("done");
    };
    if (reducedMotion()) {
      await results;
      if (id === run.current) finish();
      return;
    }
    const t0 = performance.now();
    let held = 0, last = t0;
    const sweep = (now: number) => {
      if (id !== run.current) return;
      let k = (now - t0 - held) / SWEEP;
      // The beam never overtakes the real checks: it waits if they are still running
      if (!ready && k > 0.12) {
        held += now - last;
        k = 0.12;
      }
      last = now;
      beam.current = Math.min(1, k);
      paint.current();
      if (ready) setShown(Math.floor(Math.min(1, k) * CHECK_NAMES.length));
      if (k < 1) requestAnimationFrame(sweep);
      else finish();
    };
    requestAnimationFrame(sweep);
  };

  const plant = () => {
    bug.current?.fix();
    bug.current = plantBug();
    setStory(bug.current?.story ?? null);
    start();
  };
  const fix = () => {
    bug.current?.fix();
    bug.current = null;
    setStory(null);
    start();
  };

  const failed = outcomes.filter((o) => !o.ok);
  const done = phase === "done";
  const verdict = phase === "idle"
    ? "Ready when you are."
    : !done
      ? "Reading the page…"
      : failed.length
        ? story ? "Caught it." : `Found ${failed.length} ${failed.length === 1 ? "problem" : "problems"}.`
        : `All ${outcomes.length} passed.`;

  return (
    <section className={`section on-light ${s.section}`} id="self-test" ref={section}>
      <Engraving plate={2} inks={["#8f1d40", "#1b6b78"]} x="92%" y="8rem" size="clamp(22rem, 46vw, 44rem)" strength={0.2} />
      <div className="wrap">
        <div className={s.head}>
          <Heading lines={["This page", "*tests itself.*"]} />
          <p className="lede" data-reveal>A tester’s own website should survive a test. Press run and {CHECK_NAMES.length} real checks go through the page you’re on. Then plant a bug and see if it gets caught.</p>
        </div>

        <div className={s.rig}>
          <canvas ref={canvas} role="img" aria-label="A map of this page on its side. Each mark is a real link, picture, button or heading." />
          <p className={s.ends} aria-hidden="true"><span>Top of the page</span><span>Bottom</span></p>
          <div className={s.bar}>
            <div>
              <p className={s.verdict} data-bad={done && failed.length > 0 || undefined} role="status">{verdict}</p>
              {story && <p className={s.story}>{story}</p>}
            </div>
            <div className={s.buttons}>
              {story && done ? (
                <button type="button" className="btn" onClick={fix}><Wrench aria-hidden /> Fix it and rerun</button>
              ) : (
                <button type="button" className="btn" onClick={start} disabled={phase === "running"}><Play aria-hidden /> {phase === "idle" ? "Run the tests" : "Run again"}</button>
              )}
              <button type="button" className="btn ghost" onClick={plant} disabled={phase === "running"}><BugIcon aria-hidden /> Plant {story ? "another" : "a"} bug</button>
            </div>
          </div>
          <ol className={s.checks}>
            {CHECK_NAMES.map((name, i) => {
              const o = i < shown ? outcomes[i] : undefined;
              return (
                <li key={name} data-state={o ? (o.ok ? "ok" : "bad") : "wait"}>
                  <span className={s.mark} aria-hidden>{o && (o.ok ? <Check /> : <X />)}</span>
                  <span><b>{name}</b>{o && <span className={s.detail}>{o.detail}</span>}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
