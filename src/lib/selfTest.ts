/** Real checks on the page the visitor is looking at. Nothing here is scripted to pass. */
export interface Outcome {
  name: string;
  ok: boolean;
  detail: string;
  /** The elements at fault, so the map can point at them. */
  bad: Element[];
}

declare global {
  interface Window {
    __errors?: string[];
  }
}

const all = <T extends Element>(q: string) => [...document.querySelectorAll<T>(q)];
const named = (el: Element) =>
  !!(el.getAttribute("aria-label") || el.textContent?.trim() || [...el.querySelectorAll("img")].some((i) => i.alt));
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

const CHECKS: { name: string; run: () => Promise<Omit<Outcome, "name">> | Omit<Outcome, "name"> }[] = [
  { name: "Every page link opens", run: async () => {
    const links = all<HTMLAnchorElement>("a[href]").filter((a) => a.origin === location.origin && !a.pathname.includes("."));
    const paths = [...new Set(links.map((a) => a.pathname))];
    const dead = new Set<string>();
    await Promise.all(paths.map(async (p) => {
      const ok = await fetch(p, { method: "HEAD", cache: "no-store" }).then((r) => r.ok, () => false);
      if (!ok) dead.add(p);
    }));
    return { ok: !dead.size, detail: dead.size ? `${[...dead][0]} doesn’t open` : `${plural(paths.length, "page")} answered`, bad: links.filter((a) => dead.has(a.pathname)) };
  } },
  { name: "Every jump lands", run: () => {
    const jumps = all<HTMLAnchorElement>("a[href*='#']").filter((a) => a.pathname === location.pathname && a.hash.length > 1);
    const bad = jumps.filter((a) => !document.getElementById(a.hash.slice(1)));
    return { ok: !bad.length, detail: bad.length ? `${bad[0].hash} goes nowhere` : `${plural(jumps.length, "jump")} checked`, bad };
  } },
  { name: "Links say where they go", run: () => {
    const links = all("a[href]");
    const bad = links.filter((a) => !named(a));
    return { ok: !bad.length, detail: bad.length ? `${plural(bad.length, "link")} with no name` : `${plural(links.length, "link")} named`, bad };
  } },
  { name: "Buttons say what they do", run: () => {
    const buttons = all("button");
    const bad = buttons.filter((b) => !named(b));
    return { ok: !bad.length, detail: bad.length ? `${plural(bad.length, "button")} with no name` : `${plural(buttons.length, "button")} named`, bad };
  } },
  { name: "Pictures are described", run: () => {
    const imgs = all("img");
    const bad = imgs.filter((i) => !i.hasAttribute("alt"));
    return { ok: !bad.length, detail: bad.length ? `${plural(bad.length, "picture")} with no description` : `${plural(imgs.length, "picture")} checked`, bad };
  } },
  { name: "Form boxes are labelled", run: () => {
    const fields = all<HTMLInputElement>("input, textarea, select");
    const bad = fields.filter((f) => !f.labels?.length && !f.getAttribute("aria-label"));
    return { ok: !bad.length, detail: bad.length ? `${plural(bad.length, "box")} with no label` : `${fields.length} checked`, bad };
  } },
  { name: "Headings are in order", run: () => {
    const hs = all("h1, h2, h3, h4, h5, h6").filter((h) => !h.closest("dialog"));
    const bad = hs.filter((h, i) => i > 0 && +h.tagName[1] > +hs[i - 1].tagName[1] + 1);
    const one = hs.filter((h) => h.tagName === "H1").length === 1;
    return { ok: one && !bad.length, detail: !one ? "There should be one main title" : bad.length ? "A level is skipped" : `${plural(hs.length, "heading")}, one main title`, bad };
  } },
  { name: "No two parts share an ID", run: () => {
    const seen = new Set<string>();
    const bad = all("[id]").filter((e) => seen.has(e.id) || !seen.add(e.id));
    return { ok: !bad.length, detail: bad.length ? `“${bad[0].id}” is used twice` : `${seen.size} checked`, bad };
  } },
  { name: "Nothing spills sideways", run: () => {
    const extra = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    return { ok: extra <= 0, detail: extra > 0 ? `${extra}px too wide` : `Fits your ${document.documentElement.clientWidth}px screen`, bad: [] };
  } },
  { name: "No script has crashed", run: () => {
    const n = window.__errors?.length ?? 0;
    return { ok: !n, detail: n ? plural(n, "error") : "0 errors since you arrived", bad: [] };
  } },
  { name: "It appeared quickly", run: () => {
    const t = performance.getEntriesByName("first-contentful-paint")[0]?.startTime;
    return t === undefined
      ? { ok: true, detail: "Your browser doesn’t share this", bad: [] }
      : { ok: t < 2500, detail: `First seen after ${(t / 1000).toFixed(1)} s, limit 2.5 s`, bad: [] };
  } },
  { name: "The server is awake", run: async () => {
    const t = performance.now();
    const ok = await fetch(location.pathname, { method: "HEAD", cache: "no-store" }).then((r) => r.ok, () => false);
    const ms = Math.round(performance.now() - t);
    return { ok: ok && ms < 1500, detail: ok ? `Answered in ${ms} ms` : "No answer", bad: [] };
  } },
];
export const CHECK_NAMES = CHECKS.map((c) => c.name);

export const runChecks = () => Promise.all(CHECKS.map(async (c) => ({ name: c.name, ...(await c.run()) })));

/** Real defects, put into the live page and taken out again. */
export interface Bug {
  story: string;
  fix: () => void;
}
const BUGS: { story: string; plant: () => (() => void) | null }[] = [
  { story: "I pointed a footer link at a page that doesn’t exist.", plant: () => {
    const a = document.querySelector<HTMLAnchorElement>("footer a[href='/resume']");
    if (!a) return null;
    a.setAttribute("href", "/this-page-does-not-exist");
    return () => a.setAttribute("href", "/resume");
  } },
  { story: "I stripped the description from a certificate, so blind visitors can’t tell what it is.", plant: () => {
    const img = document.querySelector<HTMLImageElement>("#certifications img");
    const alt = img?.getAttribute("alt");
    if (!img || alt == null) return null;
    img.removeAttribute("alt");
    return () => img.setAttribute("alt", alt);
  } },
  { story: "I took the name off an arrow button, so a screen reader just says “button”.", plant: () => {
    const b = document.querySelector("#tools button[aria-label]");
    const label = b?.getAttribute("aria-label");
    if (!b || !label) return null;
    b.removeAttribute("aria-label");
    return () => b.setAttribute("aria-label", label);
  } },
  { story: "I broke a jump link, so it scrolls to nowhere.", plant: () => {
    const a = document.querySelector<HTMLAnchorElement>("footer a[href='/#fit']");
    if (!a) return null;
    a.setAttribute("href", "/#lost");
    return () => a.setAttribute("href", "/#fit");
  } },
];
let turn = 0;
export function plantBug(): Bug | null {
  for (let i = 0; i < BUGS.length; i++) {
    const b = BUGS[turn++ % BUGS.length];
    const fix = b.plant();
    if (fix) return { story: b.story, fix };
  }
  return null;
}

export interface Cell { x: number; y: number; w: number; h: number; el: Element }
export interface PageMap { cells: Cell[]; bands: { x: number; w: number; color: string }[] }

/** The live page lying on its side: scrolling runs left to right, and every cell is a real element. */
export function mapPage(skip: Element): PageMap {
  // Sections far below may not be laid out yet; the map needs true positions
  document.querySelectorAll<HTMLElement>("main > section").forEach((s) => (s.dataset.ready = ""));
  const tall = document.documentElement.scrollHeight;
  const wide = document.documentElement.clientWidth;
  const top = window.scrollY;
  const bands = all("main > *, footer").map((s) => {
    const r = s.getBoundingClientRect();
    const c = getComputedStyle(s);
    const flat = c.backgroundColor !== "rgba(0, 0, 0, 0)" ? c.backgroundColor : (c.backgroundImage.match(/rgba?\([^)]+\)(?=[^(]*$)/)?.[0] ?? "#0b0812");
    return { x: (r.top + top) / tall, w: r.height / tall, color: flat };
  });
  const cells: Cell[] = [];
  for (const el of all("main a, main button, main img, main input, main textarea, main h1, main h2, main h3, main h4, main canvas, main li, main p, footer a")) {
    if (skip.contains(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.left > wide) continue;
    cells.push({ x: (r.top + top) / tall, y: Math.max(0, r.left) / wide, w: r.height / tall, h: Math.min(r.width, wide) / wide, el });
  }
  return { cells, bands };
}
