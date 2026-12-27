import data from "@/data/resumeData.json";

export interface CaseStudy {
  overview: string;
  businessProblem: string;
  responsibilities: string[];
  modules: string[];
  testingStrategy: string;
  framework: string;
  impact: string;
  architecture?: { nodes: string[] };
  uiAutomation?: string;
  apiAutomation?: string;
  dbValidation?: string;
  performanceTesting?: string;
  cicd?: string;
  challenges?: string[];
  testingMetrics?: string[];
  lessonsLearned?: string;
}

export const SLUGS: Record<string, string> = { psp: "payment-gateway", rwa: "residential-platform", ppms: "ngo-management", vcip: "video-kyc" };
const TONES: Record<string, string> = { psp: "#0b0812", rwa: "#7c1d1f", ppms: "#4d1159", vcip: "#1d1250" };

export const PROJECTS = data.projects.map((p) => ({
  id: p.id,
  slug: SLUGS[p.id],
  tone: TONES[p.id],
  title: p.title,
  category: p.category,
  summary: p.summary,
  role: p.role,
  types: p.testingTypes,
  tools: p.technologies,
  metrics: Object.entries(p.metrics) as [string, string][],
  study: p.caseStudy as unknown as CaseStudy,
}));
export type Project = (typeof PROJECTS)[number];
