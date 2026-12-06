import "server-only";

import { cache } from "react";

import type { SiteMode } from "@/lib/site-mode";
import { getSiteMode } from "@/lib/site-mode.server";

import { resolveAdminAccess } from "./admin-guard";
import { resolveStorefrontView, type StorefrontView } from "./storefront-view";

/**
 * How the storefront pages render for THIS visitor. While the site is closed
 * to customers (coming_soon), a signed-in admin on the allowlist sees the live
 * storefront as a preview; everyone else still gets the coming-soon page.
 *
 * Only the pages read this. Anything that takes an order (the checkout actions)
 * keeps asking `getSiteMode` directly, so a closed site cannot be bought from,
 * preview or not.
 *
 * Memoised per request because the page gate and the preview bar both ask, and
 * the answer costs a session read. A live site skips that read entirely.
 */
export const getStorefrontView = cache(async (): Promise<StorefrontView> => {
  const siteMode = await getSiteMode();
  if (siteMode === "live") return resolveStorefrontView(siteMode, false);
  const isAdmin = (await resolveAdminAccess()).status === "ok";
  return resolveStorefrontView(siteMode, isAdmin);
});

export async function getStorefrontMode(): Promise<SiteMode> {
  return (await getStorefrontView()).mode;
}
