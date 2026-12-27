import { ArrowUpRight, Check } from "lucide-react";
import Engraving from "@/components/Engraving";
import Heading from "@/components/Heading";
import s from "./Services.module.css";

const v = (o: Record<string, string | number>) => o as React.CSSProperties;

export default function Services() {
  return (
    <section className={`section ${s.section}`} id="services">
      <Engraving plate={1} inks={["#f6cb5c", "#2b8792"]} x="86%" y="16rem" size="clamp(24rem, 52vw, 50rem)" strength={0.42} />
      <div className="wrap">
        <Heading lines={["Hand me the", "*risky parts.*"]} />
        <div className={s.board}>
          <a className={`${s.card} ${s.auto}`} href="#automation" data-glow data-reveal>
            <div className={s.copy}><h3>Test automation</h3><p>Frameworks in Java that read like plain English and run without anyone watching.</p></div>
            <div className={s.pages} data-live="off" aria-hidden="true">
              {["Pay", "Card", "Shop"].map((n, i) => (
                <div key={n} className={s.sheet} style={v({ "--k": i })}>
                  <i /><i /><i /><span><Check /></span>
                </div>
              ))}
            </div>
            <ArrowUpRight className={s.go} aria-hidden />
          </a>

          <a className={`${s.card} ${s.perf}`} href="#performance" data-glow data-reveal style={v({ "--i": 1 })}>
            <div className={s.waves} data-live="off" aria-hidden="true">
              <svg viewBox="0 0 800 300" preserveAspectRatio="none">
                {[0, 1, 2].map((k) => (
                  <path key={k} style={v({ "--k": k })} d="M0 140C70 30 130 30 200 140S330 230 400 140S530 30 600 140S730 230 800 140V300H0Z" />
                ))}
              </svg>
            </div>
            <div className={s.copy}><h3>Load and performance</h3><p>Three times your peak, on purpose, before your customers do it by accident.</p></div>
            <ArrowUpRight className={s.go} aria-hidden />
          </a>

          <a className={`${s.card} ${s.api}`} href="/work/payment-gateway" data-glow data-reveal>
            <div className={s.copy}><h3>APIs</h3><p>Payloads, rules and error paths, checked on every build.</p></div>
            <div className={s.wire} data-live="off" aria-hidden="true"><b /><u /><u /><u /><b /></div>
          </a>

          <a className={`${s.card} ${s.data}`} href="#solved" data-glow data-reveal style={v({ "--i": 1 })}>
            <div className={s.copy}><h3>Money and data</h3><p>Every rupee matched across the screen, the API and the ledger.</p></div>
            <div className={s.coins} data-live="off" aria-hidden="true">{[0, 1, 2, 3, 4].map((k) => <span key={k} style={v({ "--k": k })}>₹</span>)}</div>
          </a>

          <a className={`${s.card} ${s.ai}`} href="#ai" data-glow data-reveal style={v({ "--i": 2 })}>
            <div className={s.copy}><h3>AI answers</h3><p>Is it true, is it safe, and would you say it to a customer?</p></div>
            <p className={s.say} data-live="off" aria-hidden="true">Your refund has <s>arrived</s> <ins>not arrived yet</ins></p>
          </a>
        </div>
      </div>
    </section>
  );
}
