// What the shop has made, as Stork shows it. Pure, so the arithmetic is testable
// without a database.

import { dials } from "@/config/dials";
import type { OrderStatus } from "@/features/admin/lib/order-status";

/** Money taken and kept: unpaid, refunded and canceled orders are not profit. */
export const PROFIT_STATUSES: OrderStatus[] = [
  "paid",
  "fulfilled",
  "picked_up",
];

export type ProfitOrder = {
  deliveryMethod: string;
  amountCents: number | null;
  /** Null for an order that never went through Stripe. */
  stripeSessionId: string | null;
  items: {
    /** Null when the line has no product row: a code add-on, or a deleted one. */
    slug: string | null;
    name: string;
    quantity: number;
  }[];
};

export type Profit = {
  /** What buyers paid, shipping included. */
  grossCents: number;
  /** Gross less what the items cost to make and the shipped parcels to send. */
  netCents: number;
  /** Sold items with no cost on record, so net is too high by what they cost. */
  uncosted: string[];
};

const costs: Partial<Record<string, number>> = dials.itemCostCents;

/** Expects orders already narrowed to `PROFIT_STATUSES`. */
export function computeProfit(orders: ProfitOrder[]): Profit {
  let grossCents = 0;
  let costCents = 0;
  const uncosted = new Set<string>();

  for (const order of orders) {
    // A test-mode checkout is marked paid like any other but took no money.
    if (order.stripeSessionId?.startsWith("cs_test_")) continue;

    grossCents += order.amountCents ?? 0;
    if (order.deliveryMethod === "shipping") {
      costCents += dials.shippingCostCents;
    }
    for (const item of order.items) {
      const cost = item.slug ? costs[item.slug] : undefined;
      if (cost === undefined) uncosted.add(item.name);
      else costCents += cost * item.quantity;
    }
  }

  return {
    grossCents,
    netCents: grossCents - costCents,
    uncosted: [...uncosted].sort(),
  };
}
