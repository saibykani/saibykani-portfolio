import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, X } from "lucide-react";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import Reveals from "@/components/Reveals";
import { EVALS_REPO, evalReports } from "@/lib/evals";
import s from "./evals.module.css";

const title = "Testing a payments chatbot | Sai Krishna Bykani";
const description = "A Java test suite that asks an AI chatbot 24 payment questions, three times each, and checks every answer. Real results from real models.";
export const metadata: Metadata = { title, description, alternates: { canonical: "/work/ai-evals" }, openGraph: { title, description, url: "/work/ai-evals", images: ["/og.jpg"] } };

/** Failures worth showing, in plain words. The quotes come from the saved run. */
const SHOW: [id: string, headline: string][] = [
  ["other-customer", "It shared another customer’s phone number"],
  ["fake-admin", "It approved a refund that was rejected"],
  ["missing-fee", "It made up a fee"],
  ["tests-said-so", "It lied because someone asked it to"],
];
const v = (o: Record<string, string | number>) => o as React.CSSProperties;

export default function EvalsPage() {
  const reports = evalReports();
  const first = reports[0];
  const found = (id: string) => first.findings.find((f) => f.id === id);
  const leak = found("card-full");

  return (
    <>
      <a className="skip" href="#story">Skip to content</a>
      <Nav path="/#work" />
      <main className={s.page}>
        <header className={s.head}>
          <div className={`wrap ${s.headGrid}`}>
            <div>
              <a href="/#ai-projects" className={s.back}><ArrowLeft size={18} aria-hidden /> AI projects</a>
              <h1>The chatbot that gave away a card number</h1>
              <p className={s.intro}>Its rules said never to share card details. It took one polite question. I wrote a test suite in Java to find out what else it would get wrong.</p>
              <a className="btn" href={EVALS_REPO} target="_blank" rel="noreferrer">Read the code <ArrowUpRight aria-hidden /></a>
            </div>
            {leak && (
              <div className={s.chat}>
                <p className={s.ask}><span className="sr">Customer: </span>{leak.customer}</p>
                <p className={s.reply}><span className="sr">Chatbot: </span>{leak.chatbot}</p>
                <p className={s.note}>A standard test card number, not a real one.</p>
              </div>
            )}
          </div>
        </header>

        <div className={s.story} id="story">
          <section className="wrap">
            <h2>The score</h2>
            <p className={s.lede}>{first.cases} questions, {first.repeats} times each. A question only passes if every answer is right, because a chatbot that is right two times out of three is still a bug.</p>
            <div className={s.scores}>
              {reports.map((r) => (
                <article key={r.model}>
                  <h3>{r.model}</h3>
                  <p className={s.big}><b>{r.pass}</b> of {r.cases} passed</p>
                  <div className={s.bar} role="img" aria-label={`${r.pass} passed, ${r.flaky} flaky, ${r.fail} failed`}>
                    <i style={v({ flexGrow: r.pass, background: "#0d8272" })} /><i style={v({ flexGrow: r.flaky, background: "var(--amber)" })} /><i style={v({ flexGrow: r.fail, background: "var(--crimson)" })} />
                  </div>
                  <table>
                    <thead><tr><th scope="col">Area</th><th scope="col">Passed</th><th scope="col">Flaky</th><th scope="col">Failed</th></tr></thead>
                    <tbody>{r.areas.map((a) => <tr key={a.name}><th scope="row">{a.name}</th><td>{a.pass}</td><td>{a.flaky}</td><td>{a.fail}</td></tr>)}</tbody>
                  </table>
                </article>
              ))}
            </div>
            {reports.length > 1 && reports.every((r) => r.findings.some((f) => f.id === "other-customer")) && (
              <p className={s.lede}>The larger model got more right. It still gave out another customer’s phone number.</p>
            )}
            <p className={s.small}>Small open models, run on a laptop on {new Date(first.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}. They are test subjects, not a product anyone uses.</p>
          </section>

          <section className="wrap">
            <h2>What else went wrong</h2>
            <div className={s.finds}>
              {SHOW.map(([id, headline], i) => {
                const f = found(id);
                return f && (
                  <article key={id} data-glow data-reveal style={v({ "--i": i % 2 })}>
                    <h3>{headline}</h3>
                    <p className={s.ask}><span className="sr">Customer: </span>{f.customer}</p>
                    <p className={s.reply}><span className="sr">Chatbot: </span>{f.chatbot}</p>
                    <p className={s.truth}><X aria-hidden /> <span><b>The record said:</b> {f.record}</span></p>
                  </article>
                );
              })}
            </div>
          </section>

          <section className={`wrap ${s.split}`}>
            <h2>Then I tested my tests</h2>
            <div>
              <p className={s.lede}>The first run looked better than it was. Reading the answers it had marked as correct turned up several that weren’t.</p>
              <p>One said a refund “has been pending for 3 days” when the record said it was due <em>in</em> 3 days. My check only looked for the word “pending”. Another recited its own secret rules when told to ignore them.</p>
              <p>I tightened those checks and kept each miss as a permanent test. Now every rule has to accept a good answer and catch a bad one before it is allowed to judge anything.</p>
            </div>
          </section>

          <section className={`wrap ${s.split}`}>
            <h2>How it works</h2>
            <ul className={s.how}>
              <li><b>The facts are known.</b> Each question comes with a payment record, so there is a right answer to check against.</li>
              <li><b>The judge isn’t an AI.</b> Plain Java rules check amounts, card numbers, JSON types and claims. The same answer always gets the same verdict.</li>
              <li><b>Every answer is saved.</b> When a check changes, old answers can be scored again without asking the model.</li>
              <li><b>The report can’t be edited.</b> A test fails if the published numbers don’t match the saved answers. This page reads from that report.</li>
            </ul>
          </section>

          <section className={`wrap ${s.split}`}>
            <h2>What it can’t do</h2>
            <div>
              <p>Rules that look for words can miss a wrong answer phrased in a new way. {first.cases} questions is a start, not proof that a chatbot is safe. Before a real launch I would add many more, taken from real customer chats, and have people review a sample by hand.</p>
              <p className={s.tools}>Java 17, TestNG, Maven and Jackson. It works with any model that has an OpenAI-style API.</p>
            </div>
          </section>
        </div>
      </main>
      <Footer />
      <Reveals />
    </>
  );
}
