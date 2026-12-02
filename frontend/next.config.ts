import type { NextConfig } from "next";

// Static export: the site builds to plain HTML/CSS/JS in `out/` and can be
// hosted on any static host or CDN. Clean URLs (/en/about/) via trailing slashes.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
