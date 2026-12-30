import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Docker image sets this; `next start` needs the regular output.
  output: process.env.BUILD_STANDALONE ? "standalone" : undefined,
  typedRoutes: true,
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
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
