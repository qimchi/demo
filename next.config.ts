import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pure UI demo — no backend, no server actions, no dynamic routes.
  // Emit a fully static site to `out/` so any static host (Netlify) serves it
  // directly with zero serverless functions. This is what fixes the white
  // screen: previously the stray CRA `public/index.html` was being served.
  output: "export",

  // Static export can't use the default (server) image optimizer.
  // The app uses plain <img>, but keep this defensive so `next/image` would
  // also work if introduced later.
  images: { unoptimized: true },

  // Each route emits `/route/index.html` — clean, refresh-safe URLs on any
  // static host without extra redirect rules.
  trailingSlash: true,
};

export default nextConfig;
