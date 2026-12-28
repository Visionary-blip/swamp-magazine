import type { NextConfig } from "next";

import { dials } from "./config/dials";

// The slot uploader posts a phone master through a server action, and Next
// caps action bodies at 1 MB by default. The ceiling is derived from the dial
// rather than written twice: a little headroom above it so an oversized file
// is refused by our own check, with a sentence the founder can act on, instead
// of by the framework with a generic 413.
const actionBodyLimitMb = Math.ceil(
  (dials.slotImageMaxUploadBytes * 1.2) / (1024 * 1024),
);

const nextConfig: NextConfig = {
  // The old admin portal is retired (founder, 2026-12-28): Tools took its
  // place. Every page of it lands there; /admin/auth stays, because it is where
  // Google hands a sign-in back and where a denied session is cleared. The
  // screens are still in features/admin, so removing this brings them back.
  async redirects() {
    return [
      { source: "/admin", destination: "/tools", permanent: false },
      {
        source: "/admin/:path((?!auth(?:/|$)).*)",
        destination: "/tools",
        permanent: false,
      },
    ];
  },
  images: {
    // TEMPORARY (2026-12-06): Vercel's Hobby image allowance ran out, so every
    // uncached photo returned 402 and showed as a broken image. Until it resets
    // or the plan changes, next/image serves the original files straight from
    // Supabase / public/ with no resizing (pages are ~4x heavier on a phone).
    // Delete this line to go back to Vercel's optimizer; the width, quality and
    // cache settings below then apply again. A scheduled task reminds to do so.
    unoptimized: true,
    // Vercel's Hobby plan caps image transformations, and every distinct
    // source x width is one. Next's default list is 16 widths, so a crawler or
    // preview tool that walks a page's whole srcset costs 16 transformations per
    // photo (the dashboard showed ~17 per image in one spike, then 402s for
    // real visitors). Four widths cover phone, retina phone, laptop and wide
    // desktop; a request for any other width is refused rather than resized.
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [96, 256],
    qualities: [75],
    // Uploads are versioned (new filename per change), so a resized copy never
    // goes stale; the default 4 hours re-did the work for nothing. A week keeps
    // swapped gallery photos (same filename) from lingering long.
    minimumCacheTTL: 60 * 60 * 24 * 7,
    // Supabase Storage public objects (BD-6: everything reaching a page is a
    // resized WebP served through next/image). Wildcard because the project
    // ref doesn't exist yet; tighten to the real hostname at P5 cutover.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  // sharp is a native binary; bundling it breaks the resize at runtime. Listed
  // explicitly rather than trusting the framework's default externals.
  serverExternalPackages: ["sharp"],
  experimental: {
    serverActions: { bodySizeLimit: `${actionBodyLimitMb}mb` },
  },
};

export default nextConfig;
