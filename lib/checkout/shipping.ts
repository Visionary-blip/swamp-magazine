import { dials } from "@/config/dials";

/** What shipping costs on an order whose items come to `subtotalCents`. The
 * server charges from this and the pages quote from it, so they cannot differ. */
export function shippingRateCents(subtotalCents: number): number {
  return subtotalCents > dials.shippingReducedOverCents
    ? dials.shippingReducedRateCents
    : dials.shippingFlatRateCents;
}
