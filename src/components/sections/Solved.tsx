"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Num from "@/components/Num";
import Heading from "@/components/Heading";
import { isPaused, onMotionChange } from "@/lib/motion";
import { reducedMotion } from "@/lib/thermal";
import SolvedArt from "./SolvedArt";
import s from "./Solved.module.css";

const SLIDES = [
  { tone: "#1d1250", title: "Two days of testing, done in three hours", problem: "A full regression run took two days, and most of it was done by hand.", did: "I automated the screens and the APIs, and Jenkins now runs the lot every night.", stat: "3 hours", label: "for a full regression run" },
  { tone: "#0b0812", title: "The leak that only showed under pressure", problem: "In normal traffic everything looked fine. Memory was slipping away underneath.", did: "I pushed the platform to three times its peak with distributed JMeter and found it.", stat: "3× peak", label: "is where it gave way" },
  { tone: "#4d1159", title: "Tests that failed for no good reason", problem: "The page redrew itself mid-test, and the test lost the button it was about to press.", did: "I wrote waits that watch for the page to settle before touching anything.", stat: "99%", label: "of those timing failures gone" },
  { tone: "#7c1d1f", title: "The answer that arrives when it likes", problem: "Banks confirm a payment in their own time. A test that looks once will miss it.", did: "I taught the tests to keep checking the database until the update lands.", stat: "No guessing", label: "The database has the final word" },
  { tone: "#123a3a", title: "Two ledgers that had to agree", problem: "Transactions lived in MongoDB and settlements in MySQL. One missing row costs a merchant money.", did: "I built checks that read both sides and compare them, payment by payment.", stat: "2 databases", label: "cross-checked against each other" },
];
const SECONDS = 8;

export default function Solved() {
  const root = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [run, setRun] = useState(false);
  const [near, setNear] = useState(false);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    let visible = false;
    const sync = () => setRun(visible && !reducedMotion() && !isPaused());
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    }, { threshold: 0.35 });
    io.observe(root.current!);
    // Drawings stop completely once the deck leaves the screen
    const edge = new IntersectionObserver(([e]) => setNear(e.isIntersecting));
    edge.observe(root.current!);
    const off = onMotionChange(sync);
    return () => {
      io.disconnect();
      edge.disconnect();
      off();
    };
  }, []);

  const go = (n: number) => setI((n + SLIDES.length) % SLIDES.length);
  const x = SLIDES[i];

  return (
    <section className={`section ${s.section}`} id="solved">
      <div className="wrap">
        <Heading lines={["Problems", "I’ve solved."]} />
        <div
          className={s.deck}
          ref={root}
          data-run={run && !held ? "on" : "off"}
          onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
          onPointerLeave={() => setHeld(false)}
          onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)}
          onBlur={() => setHeld(false)}
          role="group"
          aria-roledescription="carousel"
          aria-label="Problems I’ve solved"
        >
          <div className={s.slide} key={i} style={{ background: x.tone }} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${SLIDES.length}`}>
            <div className={s.copy}>
              <h3>{x.title}</h3>
              <p>{x.problem}</p>
              <p>{x.did}</p>
              <p className={s.stat}><b><Num>{x.stat}</Num></b>{x.label}</p>
            </div>
            <div className={s.art} data-live={near ? "on" : "off"}>{near && <SolvedArt n={i} />}</div>
          </div>
          <div className={s.nav}>
            <div className={s.bars}>
              {SLIDES.map((y, k) => (
                <button key={y.title} type="button" onClick={() => go(k)} aria-label={y.title} aria-current={k === i || undefined}>
                  <span data-state={k < i ? "done" : k === i ? "now" : "next"} style={{ animationDuration: `${SECONDS}s` }} onAnimationEnd={() => go(i + 1)} />
                </button>
              ))}
            </div>
            <button type="button" className={s.arrow} onClick={() => go(i - 1)} aria-label="Previous slide"><ArrowLeft aria-hidden /></button>
            <button type="button" className={s.arrow} onClick={() => go(i + 1)} aria-label="Next slide"><ArrowRight aria-hidden /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
