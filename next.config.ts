import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? "",
  trailingSlash: true,
  images: { unoptimized: true },
  // Keep next dev from managing the repository's agent instructions.
  agentRules: false,
  experimental: { agentUpgrade: false, agentFeedback: false },
};

export default config;
