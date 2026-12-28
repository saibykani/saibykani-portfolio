/**
 * The two emails behind the contact form: the one I receive and the reply the sender gets.
 * Mail apps ignore modern CSS, so these are tables with inline styles on purpose.
 */
export interface Note {
  name: string;
  email: string;
  company: string;
  topic: string;
  message: string;
  device: string;
  from: string;
  at: Date;
}

const SITE = "https://saibykani-portfolio.vercel.app";
const INK = "#0a0f1c", PANEL = "#16213b", BLUE = "#1d4ed8", SKY = "#8ab4ff", BONE = "#eef1f6", SOFT = "#b4bfd6", GREEN = "#5fd6a0";
const DISPLAY = "'Bodoni Moda',Didot,'Bodoni MT',Georgia,serif", BODY = "Jost,'Century Gothic','Segoe UI',Helvetica,Arial,sans-serif";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const first = (name: string) => name.split(/\s+/)[0];
const india = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...o }).format(d);
const when = (d: Date) => `${india(d, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}, ${india(d, { hour: "numeric", minute: "2-digit" })} India time`;

const shell = (preview: string, body: string) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark">
<style>@import url("https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,wght@0,600;1,600&family=Jost:wght@400;600&display=swap");
@media (max-width:480px){.pad{padding-left:22px!important;padding-right:22px!important}.big{font-size:38px!important}}</style></head>
<body style="margin:0;padding:0;background:${INK};" bgcolor="${INK}">
<div style="display:none;max-height:0;overflow:hidden;">${preview}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${INK}" style="background:${INK};"><tr><td align="center" style="padding:28px 10px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;font-family:${BODY};color:${BONE};font-size:17px;line-height:1.55;">${body}</table>
</td></tr></table></body></html>`;

const row = (html: string, pad = "0 40px") => `<tr><td class="pad" style="padding:${pad};">${html}</td></tr>`;
const title = (a: string, b: string) => `<h1 class="big" style="margin:0;font-family:${DISPLAY};font-weight:600;font-size:50px;line-height:1.02;letter-spacing:-0.02em;color:#ffffff;">${a}<br><em style="color:${SKY};">${b}</em></h1>`;
const button = (href: string, label: string, solid = true) => `<a href="${href}" style="display:inline-block;margin:0 10px 10px 0;padding:14px 24px;border-radius:9px;font-weight:600;text-decoration:none;${solid ? `background:#ffffff;color:${INK};` : `border:1px solid ${SOFT};color:#ffffff;`}">${label}</a>`;

/** A bank card like the ones circling the portrait, made out to whoever wrote. */
const card = (name: string, line: string, date: string) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${BLUE}" style="max-width:400px;border-radius:18px;background:${BLUE};background-image:linear-gradient(135deg,#3f74f5 0%,#2f62e8 45%,#123a9c 100%);color:#ffffff;">
<tr><td style="padding:22px 26px 0;font-weight:600;font-size:18px;">Sai Bykani</td><td align="right" style="padding:22px 26px 0;font-weight:600;font-size:15px;"><span style="display:inline-block;width:20px;height:20px;line-height:20px;border-radius:10px;background:${GREEN};color:${INK};text-align:center;font-size:13px;">&#10003;</span>&nbsp; Received</td></tr>
<tr><td colspan="2" style="padding:22px 26px 0;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td width="42" height="32" bgcolor="#d9e2f5" style="border-radius:7px;background:#d9e2f5;font-size:0;line-height:0;">&nbsp;</td></tr></table></td></tr>
<tr><td colspan="2" style="padding:16px 26px 0;font-size:22px;line-height:1.3;">${line}</td></tr>
<tr><td style="padding:18px 26px 24px;font-size:16px;word-break:break-word;">${name}</td><td align="right" style="padding:18px 26px 24px;font-size:16px;white-space:nowrap;">${date}</td></tr></table>`;

const step = (state: "done" | "now" | "next", word: string, text: string) => {
  const look = { done: `background:${GREEN};color:${INK};`, now: `background:${SKY};color:${INK};`, next: `border:1px solid ${SOFT};color:${SOFT};` }[state];
  return `<tr><td width="44" valign="top" style="padding:9px 0;"><span style="display:inline-block;width:26px;height:26px;line-height:26px;border-radius:14px;text-align:center;font-size:14px;font-weight:600;${look}">${{ done: "&#10003;", now: "&#8226;", next: "&nbsp;" }[state]}</span></td><td style="padding:9px 0;color:${state === "next" ? SOFT : BONE};"><b style="font-weight:600;color:${state === "next" ? SOFT : "#ffffff"};">${word}</b> ${text}</td></tr>`;
};

/** What lands in my inbox. */
export function forMe(n: Note) {
  const words = n.message.trim().split(/\s+/).length;
  const who = esc(n.name);
  const reply = `mailto:${encodeURIComponent(n.email)}?subject=${encodeURIComponent(`Re: ${n.topic}`)}&body=${encodeURIComponent(`Hi ${first(n.name)},\n\nThank you for writing.\n\n\n\nSai Krishna Bykani\n${SITE}`)}`;
  const facts: [string, string][] = [
    ["Name", who],
    ["Email", `<a href="mailto:${esc(n.email)}" style="color:${SKY};">${esc(n.email)}</a>`],
    ["Company", esc(n.company) || "Not given"],
    ["About", esc(n.topic)],
    ["Sent", when(n.at)],
    ["Came from", esc(n.from)],
    ["Device", esc(n.device)],
    ["Length", `${words} ${words === 1 ? "word" : "words"}`],
  ];
  return {
    subject: `${n.name}${n.company ? ` from ${n.company}` : ""}: ${n.topic}`,
    html: shell(
      esc(n.message.slice(0, 140)),
      row(title("You have", "a message."), "20px 40px 28px") +
        row(card(who, esc(n.topic), india(n.at, { day: "2-digit", month: "short" }))) +
        row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td bgcolor="#ffffff" style="padding:26px 28px;border-radius:16px;background:#ffffff;color:${INK};font-size:18px;line-height:1.6;word-break:break-word;">${esc(n.message).replace(/\r?\n/g, "<br>")}</td></tr></table>`, "28px 40px 24px") +
        row(button(reply, `Reply to ${esc(first(n.name))}`)) +
        row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${facts.map(([k, v]) => `<tr><td width="110" valign="top" style="padding:11px 0;border-top:1px solid #2a3654;color:${SOFT};">${k}</td><td style="padding:11px 0;border-top:1px solid #2a3654;color:#ffffff;word-break:break-word;">${v}</td></tr>`).join("")}</table>`, "20px 40px 30px"),
    ),
    text: `${n.message}\n\n${n.name}\n${n.email}\nCompany: ${n.company || "Not given"}\nAbout: ${n.topic}\nSent: ${when(n.at)}\nCame from: ${n.from}\nDevice: ${n.device}`,
  };
}

/** What the sender gets back. Their message isn't repeated, so nobody can use the form to mail text to strangers. */
export function forThem(n: Note) {
  // A name is the only thing they typed that appears here: letters only, so it can't carry a link
  const safe = n.name.replace(/[^\p{L}\p{M}\s'’-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 40) || "there";
  const hi = esc(first(safe));
  return {
    subject: "Your message reached me",
    html: shell(
      "Thank you for writing. I’ll read it myself and reply by email.",
      row(title(`Thank you,`, `${hi}.`), "20px 40px 28px") +
        row(card(esc(safe), "Message delivered", india(n.at, { day: "2-digit", month: "short" }))) +
        row(`<p style="margin:0;">Your message reached me safely. I read every one myself, and I’ll reply to this address.</p>`, "28px 40px 8px") +
        row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${step("done", "Given", "you sent me a message")}${step("now", "When", "I sit down and read it")}${step("next", "Then", "you get a proper reply from me")}</table>`, "8px 40px 26px") +
        row(`<p style="margin:0 0 16px;font-family:${DISPLAY};font-weight:600;font-size:27px;line-height:1.2;color:#ffffff;">While you wait</p>${button(`${SITE}/#automation`, "Watch me test a payment")}${button(`${SITE}/resume`, "Read my résumé", false)}`, "4px 40px 24px") +
        row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${PANEL}" style="background:${PANEL};border-radius:16px;"><tr><td width="88" style="padding:18px 0 18px 20px;"><img src="${SITE}/mail-portrait.jpg" width="72" height="72" alt="Sai Krishna Bykani" style="display:block;border-radius:36px;"></td><td style="padding:18px 20px;line-height:1.4;"><b style="font-weight:600;color:#ffffff;">Sai Krishna Bykani</b><br>Automation, Performance &amp; AI Test Engineer<br><a href="${SITE}" style="color:${SKY};">See my portfolio</a></td></tr></table>`, "0 40px 20px") +
        row(`<p style="margin:0;font-size:14px;color:${SOFT};">You’re getting this because this address was used in the contact form on my portfolio. If that wasn’t you, you can ignore it.</p>`, "0 40px 24px"),
    ),
    text: `Thank you, ${first(safe)}.\n\nYour message reached me safely. I read every one myself, and I’ll reply to this address.\n\nSai Krishna Bykani\nAutomation, Performance & AI Test Engineer\n${SITE}\n\nIf you didn’t use the contact form on my portfolio, you can ignore this email.`,
  };
}
