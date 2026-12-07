import type { MetadataRoute } from "next";

import { dials } from "@/config/dials";

// Vercel's Hobby plan caps image transformations, and in December 2026 one
// Meta crawler (meta-externalagent) fetched every width of every photo and used
// the allowance up, so real visitors got broken images. robots.txt is a request,
// not a lock -- the enforceable half is a Vercel Firewall rule on the same user
// agent. Link previews (facebookexternalhit, Twitterbot) are left alone: the
// founder sells off Instagram, and they read /opengraph-image, not /_next/image.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "meta-externalagent", disallow: "/" },
      // No crawler needs a resized copy; the page and its sitemap are enough.
      { userAgent: "*", allow: "/", disallow: ["/_next/image", "/admin"] },
    ],
    sitemap: new URL("/sitemap.xml", dials.canonicalSiteUrl).toString(),
  };
}
