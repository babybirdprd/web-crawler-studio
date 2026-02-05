import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: [
    "crawlee",
    "@crawlee/playwright",
    "@crawlee/core",
    "@crawlee/utils",
    "@crawlee/browser-pool",
    "playwright",
  ],
};

export default nextConfig;
