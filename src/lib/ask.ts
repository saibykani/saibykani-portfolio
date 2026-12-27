import data from "@/data/resumeData.json";
import { SLUGS } from "./projects";

export interface Answer {
  title: string;
  body: string[];
  links?: { label: string; href: string }[];
}

export const JUMPS: { label: string; href: string; nav?: boolean }[] = [
  { label: "Automation", href: "/#automation", nav: true },
  { label: "Performance", href: "/#performance", nav: true },
  { label: "AI testing", href: "/#ai", nav: true },
  { label: "AI projects", href: "/#ai-projects" },
  { label: "Case study: Testing a payments chatbot", href: "/work/ai-evals" },
  { label: "Work", href: "/#work", nav: true },
  { label: "Self-test", href: "/#self-test", nav: true },
  { label: "Problems I’ve solved", href: "/#solved" },
  { label: "Experience", href: "/#experience", nav: true },
  { label: "Certifications", href: "/#certifications" },
  { label: "Check my fit for a job", href: "/#fit" },
  { label: "Bug Hunt game", href: "/#game" },
  { label: "Contact", href: "/#contact", nav: true },
  ...data.projects.map((p) => ({ label: `Case study: ${p.title}`, href: `/work/${SLUGS[p.id]}` })),
  { label: "Résumé", href: "/resume" },
];

export const SUGGESTIONS = ["Performance testing", "Which tools?", "Current job", "How to hire Sai"];

const { personal, experience, skills, education, certifications, projects } = data;
const job = experience[0];
const cat = (i: number) => skills.categories[i];

/**
 * Keyword lookup over the résumé. No model, no network, no invented answers.
 * weight: how specific the topic is, so "tools for API testing" lands on API, not tools.
 */
const TOPICS: { keys: string[]; weight: number; reply: Answer }[] = [
  ...projects.map((p) => ({
    weight: 4,
    keys: { psp: ["gateway", "psp", "payment gateway"], rwa: ["rwa", "resident", "community", "welfare"], ppms: ["ngo", "donor", "ppms"], vcip: ["kyc", "video", "vcip", "banking", "bank"] }[p.id] ?? [],
    reply: { title: p.title, body: [p.summary], links: [{ label: "Read the case study", href: `/work/${SLUGS[p.id]}` }] },
  })),
  {
    weight: 3,
    keys: ["performance", "jmeter", "load", "stress", "spike", "endurance", "grafana", "scalability"],
    reply: { title: "Performance testing", body: [cat(2).skills.join(", "), ...job.contributions["Performance Engineering"].slice(0, 2)], links: [{ label: "Watch the load test", href: "/#performance" }] },
  },
  {
    weight: 3,
    keys: ["api", "postman", "newman", "rest assured", "integration"],
    reply: { title: "API testing", body: [cat(1).skills.join(", "), job.contributions["API Validation & Automation"][0]] },
  },
  {
    weight: 3,
    keys: ["automation", "automate", "selenium", "java", "cucumber", "bdd", "testng", "maven", "ui"],
    reply: { title: "Test automation", body: [cat(0).skills.join(", "), job.contributions["UI Automation & Testing"][1]], links: [{ label: "See automation", href: "/#automation" }] },
  },
  {
    weight: 3,
    keys: ["database", "db", "sql", "mysql", "mongodb", "mongo", "backend", "reconciliation"],
    reply: { title: "Backend and data checks", body: [job.contributions["Backend & DB Validation"][0]] },
  },
  {
    weight: 3,
    keys: ["jenkins", "ci", "cd", "pipeline", "devops", "jira", "defect", "docker"],
    reply: { title: "Pipelines and defects", body: job.contributions["CI/CD & Defect Management"] },
  },
  {
    weight: 3,
    keys: ["upi", "payment", "card", "settlement", "acquiring", "fintech"],
    reply: { title: "Payments", body: [job.domain], links: [{ label: "Follow a payment", href: "/#automation" }] },
  },
  {
    weight: 4,
    keys: ["cert", "certificate", "certification", "certified", "ibm", "google", "course", "ai", "artificial intelligence", "llm"],
    reply: { title: "AI certifications", body: certifications.map((c) => `${c.name}, ${c.issuer}, ${c.issued}`), links: [{ label: "See my AI projects", href: "/#ai-projects" }, { label: "Try the AI testing demo", href: "/#ai" }, ...certifications.map((c) => ({ label: `Verify ${c.issuer}`, href: c.url }))] },
  },
  {
    weight: 4,
    keys: ["contact", "email", "mail", "phone", "call", "hire", "hiring", "reach", "linkedin", "github", "available"],
    reply: { title: "Contact Sai", body: [personal.email, personal.phone], links: [{ label: "Send a message", href: "/#contact" }, { label: "Check a job description", href: "/#fit" }, { label: "LinkedIn", href: personal.linkedin }, { label: "GitHub", href: personal.github }] },
  },
  {
    weight: 4,
    keys: ["problem", "challenge", "bug", "flaky", "webhook", "leak"],
    reply: { title: "Problems I’ve solved", body: ["A memory leak at three times peak, flaky tests, late messages, and a two-day test run cut to three hours."], links: [{ label: "Watch the slides", href: "/#solved" }] },
  },
  {
    weight: 5,
    keys: ["saige", "saigeai", "saige ai", "touqa", "saige qa", "leadex", "vault", "fit", "prep", "ai project", "ai app"],
    reply: { title: "AI apps", body: ["SaigeAI, Saige-Prep, Saige QA AI, Saige Fit, Saige Vault and Leadex AI."], links: [{ label: "See them all", href: "/#ai-projects" }] },
  },
  {
    weight: 4,
    keys: ["self test", "test this", "site", "website", "page"],
    reply: { title: "This page tests itself", body: ["Run 12 real checks on this website, then plant a bug and see if it gets caught."], links: [{ label: "Run the self-test", href: "/#self-test" }] },
  },
  {
    weight: 5,
    keys: ["resume", "cv", "pdf"],
    reply: { title: "Résumé", body: ["Read it online, print it, or download the PDF."], links: [{ label: "Open the résumé", href: "/resume" }, { label: "Download PDF", href: "/Sai_Krishna_Bykani_Resume.pdf" }] },
  },
  {
    weight: 2,
    keys: ["job", "work", "company", "experience", "toucan", "role", "year", "employer"],
    reply: { title: job.company, body: [`${job.role}, ${job.duration}`, job.contributions["UI Automation & Testing"][0]], links: [{ label: "Read more", href: "/#experience" }] },
  },
  { weight: 3, keys: ["education", "college", "degree", "study", "btech", "university"], reply: { title: education[0].degree, body: [`${education[0].institution}, ${education[0].duration}`] } },
  { weight: 3, keys: ["where", "location", "based", "city", "hyderabad"], reply: { title: "Location", body: [personal.location] } },
  { weight: 2, keys: ["project", "portfolio"], reply: { title: "Projects", body: projects.map((p) => p.title), links: [{ label: "See the work", href: "/#work" }] } },
  { weight: 2, keys: ["skill", "tool", "stack", "tech", "technology"], reply: { title: "Tools", body: skills.categories.slice(0, 5).map((c) => `${c.title}: ${c.skills.join(", ")}`) } },
  { weight: 1, keys: ["who", "about", "sai", "summary", "krishna", "bykani"], reply: { title: personal.name, body: [personal.summary] } },
];

/** Lower case, no accents, so "resume" finds "Résumé". */
export const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function answer(q: string): Answer | null {
  const words = plain(q).replace(/[^a-z0-9]+/g, " ").trim().split(" ");
  const text = ` ${words.join(" ")} `;
  const hit = (k: string) => (k.includes(" ") ? text.includes(` ${k} `) : words.some((w) => w === k || w === `${k}s` || w === `${k}es`));
  let best: Answer | null = null;
  let score = 0;
  for (const t of TOPICS) {
    const n = t.keys.filter(hit).length * t.weight;
    if (n > score) {
      score = n;
      best = t.reply;
    }
  }
  return best;
}
