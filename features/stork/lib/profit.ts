// What the shop has made, as Stork shows it. Pure, so the arithmetic is testable
// without a database.

import { dials } from "@/config/dials";
import type { OrderStatus } from "@/features/admin/lib/order-status";
import { formatUsd } from "@/lib/money";

/** Money taken and kept: unpaid, refunded and canceled orders are not profit. */
export const PROFIT_STATUSES: OrderStatus[] = [
  "paid",
  "fulfilled",
  "picked_up",
];

export type ProfitOrder = {
  id: string;
  deliveryMethod: string;
  amountCents: number | null;
  /** Null for an order that never went through Stripe. */
  stripeSessionId: string | null;
  items: {
    /** Null when the line has no product row: a code add-on, or a deleted one. */
    slug: string | null;
    name: string;
    quantity: number;
    /** The price the line was charged at, for one unit. */
    unitPriceCents: number;
  }[];
};

export type CatalogProduct = {
  slug: string;
  name: string;
  priceCents: number;
  active: boolean;
};

export type ProductProfit = {
  name: string;
  /** To make one. Null when no cost is on record. */
  costCents: number | null;
  /** Today's price less cost, for one. Null without a cost or a product row. */
  eachCents: number | null;
  sold: number;
  /** What its sales brought in less what they cost to make; no shipping. */
  profitCents: number | null;
};

export type OrderProfit = {
  /** What was paid less the items' cost and, if shipped, the parcel's. */
  netCents: number;
  /** True when an item has no cost on record, so the figure is too high. */
  uncosted: boolean;
};

export type Profit = {
  /** What buyers paid, shipping included. */
  grossCents: number;
  /** Gross less what the items cost to make and the shipped parcels to send. */
  netCents: number;
  /** Sold items with no cost on record, so net is too high by what they cost. */
  uncosted: string[];
  /** Every product on sale, and any other that has sold. */
  products: ProductProfit[];
  /** By order id. A test-mode order has no entry: it made nothing. */
  orders: Partial<Record<string, OrderProfit>>;
};

const costs: Partial<Record<string, number>> = dials.itemCostCents;

/** Expects orders already narrowed to `PROFIT_STATUSES`. */
export function computeProfit(
  orders: ProfitOrder[],
  catalog: CatalogProduct[] = [],
): Profit {
  let grossCents = 0;
  let costCents = 0;
  const byOrder: Profit["orders"] = {};
  const uncosted = new Set<string>();
  // By slug, or by name for a line with no product row.
  const sales = new Map<
    string,
    { name: string; sold: number; takenCents: number }
  >();

  for (const order of orders) {
    // A test-mode checkout is marked paid like any other but took no money.
    if (order.stripeSessionId?.startsWith("cs_test_")) continue;

    let orderCostCents =
      order.deliveryMethod === "shipping" ? dials.shippingCostCents : 0;
    let orderUncosted = false;
    for (const item of order.items) {
      const cost = item.slug ? costs[item.slug] : undefined;
      if (cost === undefined) {
        uncosted.add(item.name);
        orderUncosted = true;
      } else {
        orderCostCents += cost * item.quantity;
      }

      const key = item.slug ?? item.name;
      const sale = sales.get(key) ?? {
        name: item.name,
        sold: 0,
        takenCents: 0,
      };
      sale.sold += item.quantity;
      // A free order's lines still carry the list price, which nobody paid.
      if (order.amountCents !== 0) {
        sale.takenCents += item.unitPriceCents * item.quantity;
      }
      sales.set(key, sale);
    }

    grossCents += order.amountCents ?? 0;
    costCents += orderCostCents;
    byOrder[order.id] = {
      netCents: (order.amountCents ?? 0) - orderCostCents,
      uncosted: orderUncosted,
    };
  }

  return {
    grossCents,
    netCents: grossCents - costCents,
    uncosted: [...uncosted].sort(),
    products: productProfits(catalog, sales),
    orders: byOrder,
  };
}

/** A profit as Stork writes it: "+$26", "-$8". */
export function formatProfit(cents: number): string {
  return `${cents < 0 ? "" : "+"}${formatUsd(cents)}`;
}

/** Money in is green, money out red, nothing neither. Costs are passed negated. */
export function moneyColor(cents: number, positive = "text-brand-green") {
  if (cents === 0) return "text-cream";
  return cents > 0 ? positive : "text-brand-red";
}

function productProfits(
  catalog: CatalogProduct[],
  sales: Map<string, { name: string; sold: number; takenCents: number }>,
): ProductProfit[] {
  const listed = catalog.filter(
    (product) => product.active || sales.has(product.slug),
  );
  const unlisted = [...sales.keys()].filter(
    (key) => !listed.some((product) => product.slug === key),
  );

  return [
    ...listed.map((product) => ({ key: product.slug, product })),
    ...unlisted.map((key) => ({ key, product: undefined })),
  ].map(({ key, product }) => {
    const sale = sales.get(key);
    const cost = costs[key];
    const sold = sale?.sold ?? 0;
    return {
      name: product?.name ?? sale?.name ?? key,
      costCents: cost ?? null,
      eachCents:
        cost === undefined || !product ? null : product.priceCents - cost,
      sold,
      profitCents:
        cost === undefined ? null : (sale?.takenCents ?? 0) - cost * sold,
    };
  });
}
