import type { MetadataRoute } from "next";
import { PROJECTS } from "@/lib/projects";

const BASE = "https://saibykani-portfolio.vercel.app";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/playbook", "/resume", "/work/ai-evals", ...PROJECTS.map((p) => `/work/${p.slug}`)].map((u) => ({ url: BASE + u }));
}
