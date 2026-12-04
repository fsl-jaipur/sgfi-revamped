import type { NextConfig } from "next";

// Node runtime (Phase 1): pages are still statically generated at build time and
// refreshed on publish from the CMS (ISR / on-demand revalidation), so they stay
// as fast as the old static export. Clean URLs (/en/about/) via trailing slashes.

/** Old static-site URLs → new routes, as permanent 301s (Blueprint §11). */
const legacyRedirects: Record<string, string> = {
  "/index.html": "/en/",
  "/about.html": "/en/about/",
  "/team.html": "/en/leadership/",
  "/affiliated-units.html": "/en/state-associations/",
  "/spl.html": "/en/championships/spl/",
  "/reviews.html": "/en/reviews/",
  "/registration.html": "/en/register/",
  "/player-record.html": "/en/verify/",
};

const BACKEND_URL = (process.env.BACKEND_URL ?? "http://127.0.0.1:4000").replace(/\/$/, "");

const YEAR = 60 * 60 * 24 * 365;
const WEEK = 60 * 60 * 24 * 7;

const nextConfig: NextConfig = {
  trailingSlash: true,
  // API and proxy paths must not get a trailing-slash redirect, so Next's
  // automatic redirect is off and src/proxy.ts adds the slash to public pages.
  skipTrailingSlashRedirect: true,
  poweredByHeader: false,
  experimental: {
    // The site's CSS is small (~27 KB); inlining it removes five render-blocking
    // requests, which was the largest delay before the hero renders on mobile.
    inlineCss: true,
    // The registration form sends an optional photo (up to 2 MB) through a server action.
    serverActions: { bodySizeLimit: "3mb" },
  },
  images: {
    // Uploads are on Cloudinary in staging/production (the backend returns full
    // https URLs); in development they come through the /uploads proxy below.
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com", pathname: "/**" }],
    formats: ["image/avif", "image/webp"],
    // 75 is next/image's default; the homepage hero sits under a dark overlay at 70.
    qualities: [70, 75],
    deviceSizes: [390, 640, 828, 1080, 1280, 1600, 1920],
    imageSizes: [48, 96, 160, 256, 384],
    minimumCacheTTL: WEEK,
  },
  // The backend (Express, BACKEND_URL) is reached through this site:
  //   /uploads/*  images and documents, same-origin so next/image can optimise them
  //   /backend/*  the admin panel's API calls, so the session cookie is first-party
  async rewrites() {
    return [
      { source: "/uploads/:path*", destination: `${BACKEND_URL}/uploads/:path*` },
      { source: "/backend/:path*", destination: `${BACKEND_URL}/:path*` },
    ];
  },
  async redirects() {
    return Object.entries(legacyRedirects).map(([source, destination]) => ({
      source,
      destination,
      statusCode: 301 as const,
    }));
  },
  async headers() {
    return [
      {
        // Self-hosted images and fonts in /public. Filenames are stable rather than
        // hashed, so cache for a week at the browser and let the CDN revalidate.
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: `public, max-age=${WEEK}, stale-while-revalidate=${YEAR}` }],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
