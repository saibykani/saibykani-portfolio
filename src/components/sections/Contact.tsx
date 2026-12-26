"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, Copy, Send } from "lucide-react";
import Heading from "@/components/Heading";
import { GitHubIcon, LinkedInIcon } from "@/components/BrandIcons";
import data from "@/data/resumeData.json";
import s from "./Contact.module.css";

const { email, phone, location, linkedin, github, name } = data.personal;

export default function Contact() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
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
    const body = new FormData(e.currentTarget);
    body.append("_subject", "New Portfolio Message!");
    body.append("_captcha", "false");
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${email}`, { method: "POST", body });
      // The service can answer 200 and still refuse, so read what it says
      const reply = await res.json().catch(() => null);
      setStatus(res.ok && String(reply?.success) === "true" ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  };

  return (
    <>
      <section className={`section ${s.section}`} id="contact">
        <div className={`wrap ${s.grid}`}>
          <div>
            <Heading lines={["Let’s test", "something."]} />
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
                <label>Message<textarea name="message" required rows={5} /></label>
                {status === "error" && <p className={s.error} role="alert">That didn’t send. Please email me directly instead.</p>}
                <button type="submit" className="btn" aria-disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send message"} <Send aria-hidden /></button>
              </form>
            )}
          </div>
        </div>
      </section>
      <footer className={s.footer}>
        <div className="wrap">
          <span>{name}, {location}</span>
          <span><a href="/resume">Résumé</a><a href="#top">Back to top</a></span>
        </div>
        <div className={s.bar} aria-hidden />
      </footer>
    </>
  );
}
