import type { SiteMode } from "@/lib/site-mode";

export type StorefrontView = {
  /** The mode the storefront pages render in for this visitor. */
  mode: SiteMode;
  /**
   * True only when the pages render live for an admin while the site is closed
   * to everyone else. The pages must say so on screen: without that, a founder
   * who closes the shop and then looks at it still sees a store, and reads the
   * toggle as broken.
   */
  previewing: boolean;
};

/**
 * The preview rule, kept free of I/O so it can be tested on its own. It is the
 * one conditional in a gate that otherwise fails closed, so it is additive by
 * construction: it can turn `coming_soon` into `live` for an admin and nothing
 * else. A live site is never a preview, and no input closes an open one.
 */
export function resolveStorefrontView(
  siteMode: SiteMode,
  isAdmin: boolean,
): StorefrontView {
  if (siteMode === "live") return { mode: "live", previewing: false };
  return isAdmin
    ? { mode: "live", previewing: true }
    : { mode: "coming_soon", previewing: false };
}
