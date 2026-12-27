"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Check, Lock, X } from "lucide-react";
import Heading from "@/components/Heading";
import { isPaused, onMotionChange } from "@/lib/motion";
import { reducedMotion, seeded } from "@/lib/thermal";
import s from "./Automate.module.css";

const TESTS = [
  {
    name: "Card approved",
    method: "card",
    button: "Pay ₹2,499",
    note: "₹2,499 paid",
    card: "4111 1111 1111 1111",
    taps: 1,
    ok: true,
    steps: ["Given a basket worth ₹2,499", "When the customer enters a valid card", "And taps Pay", "Then the payment is approved", "And the ledger shows ₹2,499, once"],
    result: "Payment approved",
    api: "APPROVED",
    apiNote: "Status and amount match",
    ledger: "₹2,499",
    ledgerNote: "One charge recorded",
  },
  {
    name: "Card declined",
    method: "card",
    button: "Pay ₹2,499",
    note: "You have not been charged",
    card: "4000 0000 0000 0002",
    taps: 1,
    ok: false,
    steps: ["Given a basket worth ₹2,499", "When the customer’s card has no balance", "And they tap Pay", "Then the payment is declined", "And nothing is charged"],
    result: "Card declined",
    api: "DECLINED",
    apiNote: "Refused, as it should be",
    ledger: "₹0",
    ledgerNote: "No charge recorded",
  },
  {
    name: "Pay tapped twice",
    method: "card",
    button: "Pay ₹2,499",
    note: "₹2,499 paid",
    card: "4111 1111 1111 1111",
    taps: 2,
    ok: true,
    steps: ["Given a basket worth ₹2,499", "When the customer enters a valid card", "And taps Pay twice by accident", "Then only one payment goes through", "And the ledger shows ₹2,499, once"],
    result: "Payment approved",
    api: "1 of 2",
    apiNote: "Second request refused",
    ledger: "₹2,499",
    ledgerNote: "Charged once, not twice",
  },
  {
    name: "UPI payment",
    method: "upi",
    button: "Pay by UPI",
    note: "₹2,499 paid by UPI",
    card: "customer@upi",
    taps: 1,
    ok: true,
    steps: ["Given a basket worth ₹2,499", "When the customer chooses UPI", "And approves it in their app", "Then the payment is approved", "And the money reaches the right merchant"],
    result: "Payment approved",
    api: "SUCCESS",
    apiNote: "UPI reference returned",
    ledger: "₹2,499",
    ledgerNote: "Credited to the merchant",
  },
  {
    name: "Bank goes silent",
    method: "card",
    button: "Pay ₹2,499",
    note: "Your money is on its way back",
    card: "4111 1111 1111 1111",
    taps: 1,
    ok: false,
    steps: ["Given a basket worth ₹2,499", "When the customer enters a valid card", "And the bank never replies", "Then the payment is reversed", "And the customer is not out of pocket"],
    result: "Payment reversed",
    api: "TIMEOUT",
    apiNote: "Reversal sent by itself",
    ledger: "₹0",
    ledgerNote: "Charge and reversal cancel out",
  },
  {
    name: "Refund",
    method: "card",
    button: "Refund ₹2,499",
    note: "₹2,499 on its way back",
    card: "4111 1111 1111 1111",
    taps: 1,
    ok: true,
    steps: ["Given an order already paid for", "When the merchant opens it", "And taps Refund", "Then the refund is accepted", "And it can’t be refunded a second time"],
    result: "Refund accepted",
    api: "REFUNDED",
    apiNote: "Amount matches the order",
    ledger: "−₹2,499",
    ledgerNote: "One refund recorded",
  },
];
// A made-up pattern that looks like a QR code; it does not scan to anything
const QR = (() => {
  const rnd = seeded(5);
  let d = "";
  const eye = (x: number, y: number) => (x < 5 && y < 5) || (x > 9 && y < 5) || (x < 5 && y > 9);
  for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) if (!eye(x, y) && rnd() > 0.5) d += `M${x} ${y}h1v1h-1z`;
  for (const [x, y] of [[0, 0], [11, 0], [0, 11]]) d += `M${x} ${y}h4v4h-4zM${x + 1} ${y + 1}v2h2v-2z`;
  return d;
})();
const HOLD = [1100, 2000, 1700, 1700, 1500, 3200]; // ms on each step, then on the finished test
const DONE = HOLD.length - 1;

export default function Automate() {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [test, setTest] = useState(0);
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const sync = () => {
      const stop = reducedMotion() || isPaused();
      setStill(stop);
      if (stop) setStep(DONE);
    };
    sync();
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "120px 0px" });
    io.observe(root.current!);
    const off = onMotionChange(sync);
    return () => {
      io.disconnect();
      off();
    };
  }, []);

  useEffect(() => {
    if (!visible || still) return;
    const t = setTimeout(() => {
      if (step < DONE) return setStep(step + 1);
      setTest((test + 1) % TESTS.length);
      setStep(0);
    }, HOLD[step]);
    return () => clearTimeout(t);
  }, [step, test, visible, still]);

  const choose = (i: number) => {
    setTest(i);
    setStep(still ? DONE : 0);
  };
  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || !stage.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    stage.current.style.setProperty("--tx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    stage.current.style.setProperty("--ty", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };

  const t = TESTS[test];

  return (
    <section className={`section ${s.section}`} id="automation" onPointerMove={tilt}>
      <div className={`wrap ${s.grid}`} ref={root}>
        <div className={s.intro}>
          <Heading lines={["Watch me test", "a payment."]} />
          <p className="lede" data-reveal>My automation does what a customer does, then checks what a customer can’t see.</p>
        </div>

        <div className={s.script}>
          <div className={s.tabs} role="group" aria-label="Choose a test">
            {TESTS.map((x, i) => (
              <button key={x.name} type="button" aria-pressed={i === test} onClick={() => choose(i)}>{x.name}</button>
            ))}
          </div>
          <ol className={s.steps}>
            {t.steps.map((line, i) => (
              <li key={i} data-state={i < step ? "done" : i === step ? "now" : "next"}>
                <span className={s.tick} aria-hidden>{i < step && <Check />}</span>{line}
              </li>
            ))}
          </ol>
        </div>

        <div className={s.stage} ref={stage} data-step={step} data-ok={t.ok} data-taps={t.taps} data-still={still || undefined} data-away={!visible || undefined} aria-hidden="true">
          <div className={s.sun} />
          {step === 3 && !still && <div className={s.wave} />}
          <div className={s.scene}>
            <div className={s.phone}>
              <div className={s.screen}>
                <div className={s.shop}><b>Checkout</b><Lock /></div>
                <div className={s.item}>
                  <span className={s.shoe}>
                    <svg viewBox="0 0 64 40"><path d="M4 30V13c6 5 12 4 15-3l22 13c6 3 17 2 19 9v3H4z" fill="#f26a28" /><path d="M3 33h58v4H7c-3 0-4-2-4-4z" fill="#fff3d0" /><path d="M24 14l-4 5M30 17l-4 5M36 21l-4 5" stroke="#fff3d0" strokeWidth="2.4" strokeLinecap="round" /></svg>
                  </span>
                  <span>Running shoes<b>₹2,499</b></span>
                </div>
                {t.method === "upi" ? (
                  <div className={`${s.card} ${s.upi}`}>
                    <svg viewBox="0 0 15 15" shapeRendering="crispEdges"><path d={QR} fill="#0b0812" /></svg>
                    <span><b>UPI</b><span className={s.number} key={`${test}-${step >= 1}`}>{step >= 1 ? t.card : "Your UPI ID"}</span></span>
                  </div>
                ) : (
                  <div className={s.card}>
                    <span className={s.chip} />
                    <span className={s.number} key={`${test}-${step >= 1}`}>{step >= 1 ? t.card : "•••• •••• •••• ••••"}</span>
                    <span className={s.cardFoot}><span>Test card</span><span>12/30</span></span>
                  </div>
                )}
                <div className={s.pay}><span>{step === 2 ? "Processing…" : t.button}</span></div>
                <div className={s.result}>
                  <span>{t.ok ? <Check /> : <X />}</span>
                  <b>{t.result}</b>
                  <em>{t.note}</em>
                </div>
                <span className={s.finger} />
              </div>
            </div>
            <div className={`${s.float} ${s.api}`}>
              <small>API says</small><b>{t.api}</b><span><Check />{t.apiNote}</span>
            </div>
            <div className={`${s.float} ${s.db}`}>
              <small>Database says</small><b>{t.ledger}</b><span><Check />{t.ledgerNote}</span>
            </div>
          </div>
        </div>

        <p className={s.how} data-reveal>
          <b>Selenium</b>, <b>Cucumber</b> and <b>TestNG</b> drive the screen. <b>REST Assured</b> and <b>Postman</b> question the API. <b>MySQL</b> and <b>MongoDB</b> prove where the money went. <b>Jenkins</b> runs it all again every night.
        </p>
      </div>
    </section>
  );
}
