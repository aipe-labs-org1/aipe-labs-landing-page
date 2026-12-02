import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Don't write AGENTS.md on first `next dev`; doing so restarts the dev server mid-run.
  agentRules: false,
  // Pin the project root (a stray package-lock.json higher up confuses detection).
  turbopack: { root: import.meta.dirname },
  // Lessons and the landing page are read from disk at request/build time.
  outputFileTracingIncludes: {
    "/": ["./landing/**/*"],
    "/learn/**": ["./content/**/*", "./toolkit/**/*"],
    "/admin/**": ["./content/**/*"],
  },
};

export default nextConfig;
