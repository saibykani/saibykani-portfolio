import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // lets several dev servers run side by side (NEXT_DIST_DIR=.next-a next dev -p 3301)
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: { formats: ["image/avif", "image/webp"], qualities: [60, 75] },
  redirects: async () => [{ source: "/playbook", destination: "/#self-test", permanent: false }],
  experimental: { inlineCss: true },
};

export default nextConfig;
