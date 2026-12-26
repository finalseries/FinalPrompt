import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // Set by the deploy workflow: empty on a custom domain, /FinalPrompt on github.io.
  basePath: process.env.BASE_PATH || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  // AGENTS.md is the contract for agents that add prompts.
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
