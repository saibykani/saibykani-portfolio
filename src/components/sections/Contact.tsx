"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, Copy, Send } from "lucide-react";
import Heading from "@/components/Heading";
import Footer from "@/components/Footer";
import { GitHubIcon, LinkedInIcon } from "@/components/BrandIcons";
import data from "@/data/resumeData.json";
import s from "./Contact.module.css";

const { email, phone, linkedin, github } = data.personal;

const TOPICS = ["A full-time role", "Contract or freelance work", "A testing problem", "Just saying hello"];

const cameFrom = () => {
  try {
    const host = new URL(document.referrer).hostname.replace(/^www\./, "");
    return host === location.hostname ? "" : host;
  } catch {
    return "";
  }
};

/** Backup: a free form service, used whenever my own email isn't available. */
async function sendBackup(f: Record<string, string>) {
  const body = new FormData();
  const { name, email: from, company, topic, message } = f;
  Object.entries({
    Name: name, email: from, Company: company || "Not given", About: topic, Message: message, "Came from": cameFrom() || "Opened directly",
    _subject: `${name}${company ? ` from ${company}` : ""}: ${topic}`,
    _template: "box",
    _captcha: "false",
    _autoresponse: "Thank you for writing. Your message reached me safely. I read every one myself, and I’ll reply to this address.\n\nSai Krishna Bykani\nAutomation, Performance & AI Test Engineer\nhttps://saibykani-portfolio.vercel.app",
  }).forEach(([k, v]) => body.append(k, v));
  const res = await fetch(`https://formsubmit.co/ajax/${email}`, { method: "POST", body });
  // The service can answer 200 and still refuse, so read what it says
  const reply = await res.json().catch(() => null);
  return res.ok && String(reply?.success) === "true";
}

export default function Contact() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [problem, setProblem] = useState("");
  const [copied, setCopied] = useState(false);

  const sent = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (status === "sent") sent.current?.focus();
  }, [status]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setProblem("");
    const fields = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...fields, from: cameFrom() }) }).catch(() => null);
      const reply = await res?.json().catch(() => null);
      if (reply?.error) {
        setProblem(reply.error);
        return setStatus("error");
      }
      setStatus(reply?.sent || (await sendBackup(fields)) ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  };

  return (
    <>
      <section className={`section ${s.section}`} id="contact">
        <div className={`wrap ${s.grid}`}>
          <div>
            <Heading lines={["Let’s test", "*something.*"]} />
            <p className="lede" data-reveal>I’m open to full-time automation, performance and AI testing roles. Tell me what you’re building and what worries you about it.</p>
            <button type="button" onClick={copy} className={s.email}>
              <span>{email}</span>{copied ? <Check aria-hidden /> : <Copy aria-hidden />}<span className="sr">Copy email address</span>
            </button>
            <p className={s.copied} role="status">{copied ? "Copied" : ""}</p>
            <ul className={s.links}>
              <li><a href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a></li>
              <li><a href={linkedin} target="_blank" rel="noreferrer"><LinkedInIcon className={s.brand} /> LinkedIn</a></li>
              <li><a href={github} target="_blank" rel="noreferrer"><GitHubIcon className={s.brand} /> GitHub</a></li>
            </ul>
          </div>

          <div className={s.card} data-reveal>
            {status === "sent" ? (
              <div className={s.sent} role="status">
                <Check aria-hidden />
                <h3 ref={sent} tabIndex={-1}>Message sent</h3>
                <p>Thank you. I’ll reply by email.</p>
                <button type="button" className="btn ghost" onClick={() => setStatus("idle")}>Send another</button>
              </div>
            ) : (
              <form onSubmit={submit} action={`https://formsubmit.co/${email}`} method="POST">
                <label>Your name<input name="name" required autoComplete="name" /></label>
                <label>Your email<input name="email" type="email" required autoComplete="email" /></label>
                <label>Company (optional)<input name="company" autoComplete="organization" maxLength={80} /></label>
                <label>What’s it about?<select name="topic">{TOPICS.map((t) => <option key={t}>{t}</option>)}</select></label>
                <label className={s.trap} aria-hidden="true">Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
                <label className={s.full}>Message<textarea name="message" required rows={5} /></label>
                {status === "error" && <p className={s.error} role="alert">{problem || "That didn’t send. Please email me directly instead."}</p>}
                <button type="submit" className="btn" aria-disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send message"} <Send aria-hidden /></button>
              </form>
            )}
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
