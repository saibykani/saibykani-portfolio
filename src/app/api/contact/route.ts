import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { forMe, forThem, type Note } from "@/lib/contactEmail";

const WINDOW = 10 * 60_000, LIMIT = 4;
const recent = new Map<string, number[]>();

function tooMany(ip: string) {
  const now = Date.now();
  if (recent.size > 500) recent.clear();
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW);
  recent.set(ip, [...times, now]);
  return times.length >= LIMIT;
}

function device(ua: string) {
  const system = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "Unknown device";
  const browser = /Edg\//.test(ua) ? "Edge" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /Firefox|FxiOS/.test(ua) ? "Firefox" : /Chrome|CriOS/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : "";
  return browser ? `${system}, ${browser}` : system;
}

/** Text and WhatsApp alerts, only when Twilio has been set up. */
async function alertPhone(n: Note) {
  const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: token, TWILIO_PHONE_NUMBER: from, MY_PHONE_NUMBER: to, TWILIO_WHATSAPP_NUMBER: whatsapp = "whatsapp:+14155238886" } = process.env;
  if (!sid || !token || !from || !to) return;
  const text = `Portfolio: ${n.name} (${n.email}) wrote: ${n.message}`.slice(0, 1500);
  const send = async (From: string, To: string) => {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: "POST",
      headers: { Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}` },
      body: new URLSearchParams({ To, From, Body: text }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Twilio answered ${res.status}`);
  };
  const results = await Promise.allSettled([send(from, to), send(whatsapp, `whatsapp:${to.replace("whatsapp:", "")}`)]);
  for (const r of results) if (r.status === "rejected") console.error("Phone alert failed:", r.reason instanceof Error ? r.reason.message : "unknown");
}

/** Answers `sent: true` only when the message really reached my inbox, so the form knows when to use its backup. */
export async function POST(request: Request) {
  const data = await request.json().catch(() => null);
  const field = (k: string, max: number) => (typeof data?.[k] === "string" ? (data[k] as string).trim().slice(0, max) : "");
  const line = (k: string, max: number) => field(k, max).replace(/\s+/g, " ");
  const note: Note = {
    name: line("name", 80),
    email: line("email", 200),
    company: line("company", 80),
    topic: line("topic", 60) || "Just saying hello",
    message: field("message", 5000),
    from: line("from", 80) || "Opened directly",
    device: device(request.headers.get("user-agent") ?? ""),
    at: new Date(),
  };
  if (!note.name || !note.message || !/^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]+$/.test(note.email)) return NextResponse.json({ sent: false, error: "Please check your name, email and message." }, { status: 400 });
  // Only robots fill in the hidden box. Let them think it worked.
  if (field("website", 10)) return NextResponse.json({ sent: true });
  if (tooMany(request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown")) return NextResponse.json({ sent: false, error: "That’s a lot of messages. Please try again in ten minutes." }, { status: 429 });

  const { EMAIL_USER: user, EMAIL_PASS: pass, MY_EMAIL_ADDRESS: to = user } = process.env;
  if (!user || !pass || !to) return NextResponse.json({ sent: false });

  const post = nodemailer.createTransport({ service: "gmail", auth: { user, pass }, connectionTimeout: 8000, socketTimeout: 10000 });
  try {
    await post.sendMail({ from: { name: "Portfolio", address: user }, to, replyTo: { name: note.name, address: note.email }, ...forMe(note) });
  } catch (e) {
    console.error("Contact email failed:", e instanceof Error ? e.message : "unknown");
    return NextResponse.json({ sent: false });
  }
  // The message is safe now. A failed thank-you must not make the sender try again.
  const [thanks] = await Promise.allSettled([
    post.sendMail({ from: { name: "Sai Krishna Bykani", address: user }, to: { name: "", address: note.email }, replyTo: to, headers: { "Auto-Submitted": "auto-replied" }, ...forThem(note) }),
    alertPhone(note),
  ]);
  if (thanks.status === "rejected") console.error("Thank-you email failed:", thanks.reason instanceof Error ? thanks.reason.message : "unknown");
  return NextResponse.json({ sent: true, copy: thanks.status === "fulfilled" });
}
