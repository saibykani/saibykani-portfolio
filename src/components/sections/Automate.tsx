"use client";

import { useEffect, useRef, useState } from "react";
import { Check, X, Pause, RotateCcw } from "lucide-react";
import Heading from "@/components/Heading";
import { isPaused, onMotionChange } from "@/lib/motion";
import { reducedMotion } from "@/lib/thermal";
import s from "./Automate.module.css";

type Layer = "UI" | "API" | "Database";
const STEPS: { name: string; layer: Layer; check: string; caught: string }[] = [
  { name: "Merchant portal", layer: "UI", check: "A new merchant can sign up", caught: "The form accepted an incomplete merchant" },
  { name: "Checkout", layer: "UI", check: "The total matches the cart", caught: "The customer was shown the wrong total" },
  { name: "Payment gateway", layer: "API", check: "Request schema is valid", caught: "The gateway accepted a malformed request" },
  { name: "Payment switch", layer: "API", check: "The payment takes the right route", caught: "The payment went to the wrong acquirer" },
  { name: "Authorization", layer: "API", check: "Declined cards stay declined", caught: "A declined card was approved" },
  { name: "Acquiring switch", layer: "API", check: "ISO 8583 fields map correctly", caught: "An ISO 8583 field was dropped" },
  { name: "Issuer bank", layer: "API", check: "A timeout triggers a reversal", caught: "A timeout left the customer debited" },
  { name: "Clearing", layer: "Database", check: "Every capture is in the file", caught: "A captured payment was missing" },
  { name: "Settlement", layer: "Database", check: "Payout equals captures less fees", caught: "The merchant was paid the wrong amount" },
  { name: "Reconciliation", layer: "Database", check: "Both ledgers agree", caught: "MongoDB and MySQL disagreed by one row" },
  { name: "Reports", layer: "UI", check: "Totals match the ledger", caught: "The report total was out of date" },
  { name: "Dashboard", layer: "UI", check: "Status shown is the settled one", caught: "A failed payment was shown as paid" },
];

export default function Automate() {
  const root = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(-1);
  const [fault, setFault] = useState<number | null>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPausedState] = useState(false);
  const still = useRef(false);

  useEffect(() => {
    still.current = reducedMotion();
    if (still.current) setPos(STEPS.length);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    io.observe(root.current!);
    const off = onMotionChange(() => setPausedState(isPaused()));
    return () => {
      io.disconnect();
      off();
    };
  }, []);

  const stopped = fault !== null && pos === fault;
  useEffect(() => {
    if (!visible || still.current || stopped || (paused && fault === null)) return;
    const done = pos >= STEPS.length;
    const t = setTimeout(() => setPos((p) => (p >= STEPS.length ? 0 : p + 1)), done ? 2600 : 420);
    return () => clearTimeout(t);
  }, [pos, visible, stopped, paused, fault]);

  const breakStep = (i: number) => {
    if (fault === i) return reset();
    setFault(i);
    setPos(still.current ? i : 0);
  };
  const fix = () => {
    root.current?.querySelectorAll<HTMLButtonElement>("ol button")[fault!]?.focus({ preventScroll: true });
    reset();
  };
  const reset = () => {
    setFault(null);
    setPos(still.current ? STEPS.length : 0);
  };

  const now = STEPS[Math.min(Math.max(pos, 0), STEPS.length - 1)];
  const passed = Math.min(Math.max(pos, 0), STEPS.length);

  return (
    <section className={`section ${s.section}`} id="automation">
      <div className="wrap">
        <div className={s.head}>
          <Heading lines={["Break a step.", "The suite finds it."]} />
          <p className="lede" data-reveal>
            This is the path one payment takes through the gateway I automate. Each stop has a check. Pick any step to plant a bug, then watch where the run stops.
          </p>
        </div>

        <div className={s.rig} ref={root}>
          <ol className={s.flow}>
            {STEPS.map((st, i) => {
              const state = stopped && i === fault ? "caught" : stopped && i > fault! ? "held" : i < pos ? "pass" : i === pos ? "now" : "wait";
              return (
                <li key={st.name} className={s.step} data-state={state} style={{ "--r4": Math.floor(i / 4) + 1, "--c4": Math.floor(i / 4) % 2 ? 4 - (i % 4) : (i % 4) + 1, "--r2": Math.floor(i / 2) + 1, "--c2": Math.floor(i / 2) % 2 ? 2 - (i % 2) : (i % 2) + 1 } as React.CSSProperties}>
                  <button type="button" onClick={() => breakStep(i)} aria-pressed={fault === i} aria-label={`${fault === i ? "Remove the bug from" : "Plant a bug in"} ${st.name}`}>
                    <span className={s.icon} aria-hidden>
                      {state === "caught" ? <X /> : state === "held" ? <Pause /> : state === "pass" ? <Check /> : null}
                    </span>
                    <span className={s.stepName}>{st.name}</span>
                    <span className={s.layer}>{st.layer} check</span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className={s.panel} data-caught={stopped || undefined}>
            <div className={s.count}><b>{passed}</b> of {STEPS.length} checks passed</div>
            <p className={s.big}>{stopped ? STEPS[fault!].caught : pos >= STEPS.length ? "All clear. Safe to release." : now.check}</p>
            <p className={s.small} role="status">
              {stopped
                ? `Caught by the ${STEPS[fault!].layer} check at ${STEPS[fault!].name}. ${fault! < STEPS.length - 1 ? "Nothing after it ran." : "It was the last check before release."}`
                : ""}
            </p>
            {stopped && <button type="button" className="btn" onClick={fix}><RotateCcw aria-hidden /> Fix it and rerun</button>}
          </div>
        </div>

        <ul className={s.facts}>
          <li data-reveal><b>Interface</b>Selenium WebDriver, Cucumber and TestNG in a page object framework, written in Java.</li>
          <li data-reveal style={{ "--i": 1 } as React.CSSProperties}><b>API</b>REST Assured suites for payloads and business rules, with Postman and Newman on a schedule.</li>
          <li data-reveal style={{ "--i": 2 } as React.CSSProperties}><b>Data</b>Every payment checked across the interface, API and database in MySQL, Azure SQL and MongoDB.</li>
          <li data-reveal style={{ "--i": 3 } as React.CSSProperties}><b>Pipeline</b>Jenkins runs it nightly and before each release. Defects are traced to a root cause in Jira.</li>
        </ul>
      </div>
    </section>
  );
}
