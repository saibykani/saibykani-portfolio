"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { answer, JUMPS, plain, SUGGESTIONS, type Answer } from "@/lib/ask";
import s from "./Nav.module.css";

const LINKS = JUMPS.filter((j) => j.nav);

export default function Nav({ path = "" }: { path?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [active, setActive] = useState("");

  const open = () => {
    setQ("");
    dialog.current?.showModal();
    input.current?.focus();
  };
  const close = () => dialog.current?.close();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else open();
      }
    };
    window.addEventListener("keydown", onKey);
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    document.querySelectorAll("main section[id]").forEach((el) => io.observe(el));
    return () => {
      window.removeEventListener("keydown", onKey);
      io.disconnect();
    };
  }, []);

  const needle = plain(q.trim());
  const jumps = JUMPS.filter((j) => !needle || plain(j.label).includes(needle));
  const reply: Answer | null = needle.length > 1 ? answer(needle) : null;

  return (
    <header className={s.header}>
      <div className={s.bar}>
        <a href="/#top" className={s.logo}>Sai<b>Bykani</b></a>
        <nav aria-label="Main" className={s.links}>
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} aria-current={(active ? `/#${active}` : path) === l.href ? "true" : undefined}>{l.label}</a>
          ))}
        </nav>
        <button type="button" onClick={open} className={s.ask}>
          <Search size={17} aria-hidden /> <span className={s.askText}>Ask</span><span className={s.menuText}>Menu</span><span className="sr"> and search</span>
        </button>
        <span className={s.progress} aria-hidden />
      </div>

      <dialog ref={dialog} className={s.dialog} aria-label="Search and ask" onClick={(e) => e.target === dialog.current && close()}>
        <div className={s.panel}>
          <div className={s.field}>
            <Search size={20} aria-hidden />
            <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about skills, projects, experience" aria-label="Your question" />
            <button type="button" onClick={close} className={s.esc}>Close</button>
          </div>
          <div className={s.results}>
            <div aria-live="polite">
              {reply && (
                <div className={s.reply}>
                  <h3>{reply.title}</h3>
                  {reply.body.map((b) => <p key={b}>{b}</p>)}
                  {reply.links?.map((l) => (
                    <a key={l.href} href={l.href} onClick={close} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">{l.label}</a>
                  ))}
                </div>
              )}
              {needle.length > 2 && !reply && !jumps.length && (
                <p className={s.none}>Nothing in the résumé about that. Try “JMeter”, “projects” or “contact”.</p>
              )}
            </div>
            {!needle && (
              <div className={s.chips}>
                {SUGGESTIONS.map((x) => <button type="button" key={x} onClick={() => { setQ(x); input.current?.focus(); }}>{x}</button>)}
              </div>
            )}
            <ul>
              {jumps.map((j) => (
                <li key={j.href}><a href={j.href} onClick={close}>{j.label}<ArrowRight size={17} aria-hidden /></a></li>
              ))}
            </ul>
          </div>
        </div>
      </dialog>
    </header>
  );
}
