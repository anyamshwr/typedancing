import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

// TypeDancing is deployed at a SUBPATH of boredbutton.com (e.g. /typedancing).
// Set NEXT_PUBLIC_BASE_PATH="/typedancing" in the production environment so all
// routes and assets are served under that prefix. Leave it unset for local dev.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const nextConfig: NextConfig = {
  basePath,
  // Pin the workspace root to this project (a stray lockfile in the home dir would
  // otherwise make Turbopack infer the wrong root).
  turbopack: {
    root: dirname(fileURLToPath(import.meta.url)),
  },
  // Spotify tracks are loaded via <iframe> embeds; no remote image optimization needed.
  // Allow the dev server to serve resources when opened at the loopback origin.
  allowedDevOrigins: ["127.0.0.1"],
};

export default nextConfig;
