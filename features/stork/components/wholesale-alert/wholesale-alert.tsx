"use client";

import { dials } from "@/config/dials";

import { piecesToOrder, type ToOrder } from "../../lib/profit";
import { useMarkedIds } from "../../lib/use-marked";

/**
 * Says when enough pieces are waiting to be bought from the wholesaler. Silent
 * until the browser has read the taps, so it never flashes a count that the
 * taps then lower.
 */
export function WholesaleAlert({ toOrder }: { toOrder: ToOrder[] }) {
  const marked = useMarkedIds();
  if (!marked) return null;

  const pieces = piecesToOrder(toOrder, marked);
  if (pieces < dials.wholesaleOrderThreshold) return null;

  return (
    <p
      role="status"
      className="rounded-2xl border border-brand-yellow p-4 font-display text-sm leading-snug tracking-[0.1em] text-brand-yellow"
    >
      {pieces} PIECES TO ORDER FROM DIRECT WHOLESALE APPAREL
    </p>
  );
}
