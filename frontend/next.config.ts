import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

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

const YEAR = 60 * 60 * 24 * 365;
const WEEK = 60 * 60 * 24 * 7;

const nextConfig: NextConfig = {
  trailingSlash: true,
  // The CMS API (/api/...) must not be redirected to a trailing slash, so Next's
  // automatic redirect is off and src/middleware.ts adds the slash to public pages.
  skipTrailingSlashRedirect: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [390, 640, 828, 1080, 1280, 1600, 1920],
    imageSizes: [48, 96, 160, 256, 384],
    minimumCacheTTL: WEEK,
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

// withPayload wires the CMS admin (/admin) and API (/api) into the same app.
export default withPayload(nextConfig);
