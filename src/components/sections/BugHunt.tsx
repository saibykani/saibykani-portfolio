"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import Heading from "@/components/Heading";
import { useNear } from "@/lib/useNear";
import s from "./BugHunt.module.css";

type Bug = { x: number; y: number; alive: boolean; kind: number; wiggle: number };
type Shot = { x: number; y: number };
type Particle = { x: number; y: number; vx: number; vy: number; life: number; color: string };
type Popup = { x: number; y: number; life: number };

const BUG_COLORS = ["#f0379a", "#ff8a6b", "#ffd27d", "#f1ecff"];
const HI_KEY = "bughunt-hi";

function readHi() {
  try {
    return Number(localStorage.getItem(HI_KEY)) || 0;
  } catch {
    return 0;
  }
}
function writeHi(v: number) {
  try {
    localStorage.setItem(HI_KEY, String(v));
  } catch {}
}

export default function BugHunt() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<"idle" | "playing" | "over">("idle");
  const [hud, setHud] = useState({ score: 0, hi: 0, wave: 1, lives: 3 });
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const startRef = useRef<() => void>(() => {});

  const section = useRef<HTMLElement>(null);
  const near = useNear(section);

  useEffect(() => {
    if (!near) return;
    setHud((h) => ({ ...h, hi: readHi() }));
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0;
    let H = 0;
    const resize = () => {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // --- game state ---
    const stars = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), s: Math.random() * 1.6 + 0.3, v: Math.random() * 0.6 + 0.2 }));
    let ship = { x: 0.5, target: 0.5 };
    let bugs: Bug[] = [];
    let shots: Shot[] = [];
    let particles: Particle[] = [];
    let popups: Popup[] = [];
    let dir = 1;
    let marchX = 0;
    let marchY = 0;
    let score = 0;
    let wave = 1;
    let lives = 3;
    let fireCd = 0;
    let invuln = 0;
    let keys = { l: false, r: false };
    let t = 0;

    const spawnWave = () => {
      bugs = [];
      const cols = Math.max(6, Math.min(11, Math.floor(W / 70)));
      const rows = Math.min(3 + Math.floor(wave / 2), 5);
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++)
          bugs.push({ x: (c + 0.5) / cols, y: 40 + r * 38, alive: true, kind: r % BUG_COLORS.length, wiggle: Math.random() * 6 });
      dir = 1;
      marchX = 0;
      marchY = 0;
    };

    const start = () => {
      score = 0;
      wave = 1;
      lives = 3;
      shots = [];
      particles = [];
      popups = [];
      invuln = 60;
      keys = { l: false, r: false };
      spawnWave();
      setHud({ score, hi: readHi(), wave, lives });
      setPhase("playing");
    };
    startRef.current = () => {
      start();
      canvas.focus({ preventScroll: true });
    };

    const explode = (x: number, y: number, color: string, n = 16) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = Math.random() * 3 + 1;
        particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, color });
      }
    };

    const drawBug = (x: number, y: number, kind: number, wiggle: number) => {
      const c = BUG_COLORS[kind];
      const leg = Math.sin(t * 0.3 + wiggle) * 3;
      ctx.strokeStyle = c;
      ctx.lineWidth = 2;
      for (const s of [-1, 1]) {
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(x + s * 8, y + i * 5);
          ctx.lineTo(x + s * 15, y + i * 6 + (i === 0 ? leg : -leg));
          ctx.stroke();
        }
      }
      ctx.beginPath();
      ctx.moveTo(x - 4, y - 11);
      ctx.lineTo(x - 8, y - 17);
      ctx.moveTo(x + 4, y - 11);
      ctx.lineTo(x + 8, y - 17);
      ctx.stroke();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.ellipse(x, y, 9, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(x - 0.8, y - 10, 1.6, 20);
      ctx.fillStyle = "#fff";
      ctx.fillRect(x - 4, y - 7, 2, 2);
      ctx.fillRect(x + 2, y - 7, 2, 2);
    };

    const drawShip = (x: number, y: number) => {
      ctx.save();
      ctx.translate(x, y);
      // thruster
      ctx.fillStyle = `rgba(255,210,125,${0.5 + Math.random() * 0.5})`;
      ctx.beginPath();
      ctx.moveTo(-5, 12);
      ctx.lineTo(0, 22 + Math.random() * 8);
      ctx.lineTo(5, 12);
      ctx.fill();
      const g = ctx.createLinearGradient(-16, 0, 16, 0);
      g.addColorStop(0, "#ffd27d");
      g.addColorStop(0.5, "#f1ecff");
      g.addColorStop(1, "#7df3e1");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(16, 12);
      ctx.lineTo(6, 8);
      ctx.lineTo(0, 12);
      ctx.lineTo(-6, 8);
      ctx.lineTo(-16, 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#07051a";
      ctx.beginPath();
      ctx.ellipse(0, -2, 3, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    let raf = 0;
    let visible = false;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(loop);
    }, { threshold: 0.2 });

    let lastTick = 0;
    let owed = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) return;
      // Cap at 60 steps a second so the game runs at the same speed on fast displays
      owed = Math.min(owed + now - lastTick, 34);
      lastTick = now;
      if (owed < 16) return;
      owed -= 16.67;
      t++;
      ctx.clearRect(0, 0, W, H);

      // starfield
      for (const s of stars) {
        s.y += (s.v * (phaseRef.current === "playing" ? 2 : 0.6)) / H;
        if (s.y > 1) s.y = 0;
        ctx.fillStyle = `rgba(255,255,255,${0.3 + s.s * 0.3})`;
        ctx.fillRect(s.x * W, s.y * H, s.s, s.s * (phaseRef.current === "playing" ? 3 : 1));
      }

      const playing = phaseRef.current === "playing";
      const shipY = H - 44;

      if (playing) {
        if (keys.l) ship.target -= 0.02;
        if (keys.r) ship.target += 0.02;
        ship.target = Math.max(0.03, Math.min(0.97, ship.target));
        ship.x += (ship.target - ship.x) * 0.2;

        // auto-fire
        if (--fireCd <= 0) {
          shots.push({ x: ship.x * W, y: shipY - 16 });
          fireCd = 11;
        }
        shots = shots.filter((s) => (s.y -= 9) > -10);

        // formation march
        const speed = 0.35 + wave * 0.12;
        marchX += dir * speed;
        const alive = bugs.filter((b) => b.alive);
        const xs = alive.map((b) => b.x * W * 0.8 + W * 0.1 + marchX);
        if (xs.length && (Math.max(...xs) > W - 24 || Math.min(...xs) < 24)) {
          dir *= -1;
          marchY += 14;
        }

        // collisions
        for (const b of alive) {
          const bx = b.x * W * 0.8 + W * 0.1 + marchX;
          const by = b.y + marchY;
          for (const s of shots) {
            if (Math.abs(s.x - bx) < 13 && Math.abs(s.y - by) < 14) {
              b.alive = false;
              s.y = -99;
              score += 10;
              explode(bx, by, BUG_COLORS[b.kind]);
              popups.push({ x: bx, y: by, life: 1 });
              break;
            }
          }
          if (b.alive && (by > shipY - 10 || (invuln <= 0 && Math.abs(bx - ship.x * W) < 20 && Math.abs(by - shipY) < 20))) {
            lives--;
            invuln = 90;
            explode(ship.x * W, shipY, "#7df3e1", 30);
            marchY = Math.max(0, marchY - 60);
            if (lives <= 0) {
              const hi = Math.max(readHi(), score);
              writeHi(hi);
              setHud({ score, hi, wave, lives: 0 });
              setPhase("over");
            }
            break;
          }
        }
        if (invuln > 0) invuln--;
        if (!bugs.some((b) => b.alive)) {
          wave++;
          spawnWave();
        }
        if (t % 6 === 0) setHud((h) => (h.score === score && h.wave === wave && h.lives === lives ? h : { ...h, score, wave, lives }));
      } else {
        // attract mode: slow drifting bugs
        if (!bugs.length) spawnWave();
        marchX = Math.sin(t / 60) * 40;
      }

      // draw bugs
      for (const b of bugs) if (b.alive) drawBug(b.x * W * 0.8 + W * 0.1 + marchX, b.y + marchY + (playing ? 0 : Math.sin(t / 30 + b.wiggle) * 4), b.kind, b.wiggle);

      // shots
      ctx.fillStyle = "#7df3e1";
      for (const s of shots) ctx.fillRect(s.x - 1.5, s.y - 8, 3, 12);

      // particles
      particles = particles.filter((p) => (p.life -= 0.03) > 0);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.96;
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 3, 3);
      }
      ctx.globalAlpha = 1;

      // "+10 FIXED" popups
      popups = popups.filter((p) => (p.life -= 0.02) > 0);
      ctx.font = "700 14px 'Hanken Grotesk Variable', sans-serif";
      ctx.textAlign = "center";
      for (const p of popups) {
        ctx.globalAlpha = p.life;
        ctx.fillStyle = "#7df3e1";
        ctx.fillText("fixed", p.x, p.y - (1 - p.life) * 30);
      }
      ctx.globalAlpha = 1;

      if (playing && !(invuln > 0 && Math.floor(t / 5) % 2)) drawShip(ship.x * W, shipY);
    };
    io.observe(canvas);

    const setFromPointer = (clientX: number) => {
      const r = canvas.getBoundingClientRect();
      ship.target = (clientX - r.left) / r.width;
    };
    const onMove = (e: PointerEvent) => phaseRef.current === "playing" && setFromPointer(e.clientX);
    const onKey = (e: KeyboardEvent, down: boolean) => {
      const k = e.key.toLowerCase();
      const side = k === "arrowleft" || k === "a" ? "l" : k === "arrowright" || k === "d" ? "r" : null;
      if (!side) return;
      if (!down) {
        keys[side] = false;
        return;
      }
      // Never take keys from someone typing or reading elsewhere on the page
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea, select, dialog");
      if (phaseRef.current !== "playing" || !visible || typing || e.ctrlKey || e.metaKey) return;
      keys[side] = true;
      e.preventDefault();
    };
    const kd = (e: KeyboardEvent) => onKey(e, true);
    const ku = (e: KeyboardEvent) => onKey(e, false);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onMove);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onMove);
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
    };
  }, [near]);

  return (
    <section className={`section ${s.section}`} id="game" ref={section}>
      <div className="wrap">
        <div className={s.head}>
          <Heading lines={["Your *turn.*"]} />
          <p data-reveal>Clear the bugs before they reach production. Move with your mouse, finger or arrow keys. It fires by itself.</p>
        </div>
        <div className={`${s.cabinet} ${phase === "playing" ? s.playing : ""}`}>
          <div className={s.hud}>
            <span>Score <b>{hud.score}</b></span>
            <span>Wave <b>{hud.wave}</b></span>
            <span>Best <b>{Math.max(hud.hi, hud.score)}</b></span>
            <span>Lives <b>{Math.max(0, hud.lives)}</b></span>
          </div>
          <canvas ref={canvasRef} tabIndex={-1} role="img" aria-label="Bug Hunt arcade game" />
          {phase !== "playing" && (
            <div className={s.overlay}>
              <p>{phase === "over" ? "They got through" : "Bug Hunt"}</p>
              {phase === "over" && <p>{hud.score / 10} bugs fixed before production.</p>}
              <button type="button" className="btn" onClick={() => startRef.current()}><Play aria-hidden /> {phase === "over" ? "Play again" : "Play"}</button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
