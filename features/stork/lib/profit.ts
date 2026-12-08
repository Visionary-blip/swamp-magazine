// What the shop has made, as Stork shows it. Pure, so the arithmetic is testable
// without a database.

import { dials } from "@/config/dials";
import type { OrderStatus } from "@/features/admin/lib/order-status";
import { splitDesign } from "@/lib/checkout/designs";
import { formatUsd } from "@/lib/money";

/** Money taken and kept: unpaid, refunded and canceled orders are not profit. */
export const PROFIT_STATUSES: OrderStatus[] = [
  "paid",
  "fulfilled",
  "picked_up",
];

export type ProfitOrder = {
  id: string;
  /** Handed over already (shipped or picked up), so nothing is left to order. */
  delivered: boolean;
  deliveryMethod: string;
  amountCents: number | null;
  /** Null for an order that never went through Stripe. */
  stripeSessionId: string | null;
  items: {
    /** The order line's own id: what a tap on it is saved under. */
    id: string;
    size: string;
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

/** Sleep Shirts waiting to be bought in one order, and how many of each size. */
export type SleepToOrder = ToOrder & { sizes: Record<string, number> };

/** One order line that comes from the wholesaler. */
export type WholesaleItem = {
  id: string;
  name: string;
  size: string;
  quantity: number;
};

/** An order's garments still to be ordered from the wholesaler. */
export type ToOrder = { orderId: string; pieces: number };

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
  /** Orders with pieces to buy from the wholesaler, before any marks are applied. */
  toOrder: ToOrder[];
  /** The same for Sleep Shirts alone, which are bought somewhere else. */
  sleepToOrder: SleepToOrder[];
  /** Every wholesaler line sold, for the list of what the green ones add up to. */
  wholesaleItems: WholesaleItem[];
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
  const toOrder: ToOrder[] = [];
  const sleepToOrder: SleepToOrder[] = [];
  const wholesaleItems: WholesaleItem[] = [];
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
      if (isWholesale(item)) {
        wholesaleItems.push({
          id: item.id,
          name: item.name,
          size: item.size,
          quantity: item.quantity,
        });
      }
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

    const pieces = wholesalePieces(order);
    if (pieces > 0 && !order.delivered) {
      toOrder.push({ orderId: order.id, pieces });
    }

    const sleepSizes = sleepSizesOf(order.items);
    const sleepPieces = Object.values(sleepSizes).reduce((a, b) => a + b, 0);
    if (sleepPieces > 0 && !order.delivered) {
      sleepToOrder.push({
        orderId: order.id,
        pieces: sleepPieces,
        sizes: sleepSizes,
      });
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
    toOrder,
    sleepToOrder,
    wholesaleItems,
  };
}

export const SLEEP_SHIRT = "sleep-shirt";

const notWholesale: readonly string[] = dials.notBoughtWholesaleSlugs;

/**
 * How many Sleep Shirts an order has in each size. A line's size reads like
 * "L / EX-MODEL" (the design after the slash); an older line that names a pair
 * of shirts splits its quantity between them.
 */
function sleepSizesOf(
  items: { slug: string | null; size: string; quantity: number }[],
): Record<string, number> {
  const sizes: Record<string, number> = {};
  for (const item of items) {
    if (item.slug !== SLEEP_SHIRT) continue;
    const shirts = splitDesign(SLEEP_SHIRT, item.size)?.shirts ?? [
      { size: item.size.split(" / ")[0] },
    ];
    for (const shirt of shirts) {
      sizes[shirt.size] =
        (sizes[shirt.size] ?? 0) + item.quantity / shirts.length;
    }
  }
  return sizes;
}

const SIZE_ORDER = ["XS", "S", "M", "L", "XL"];

/**
 * Sleep Shirts still to buy in each size, as the founder reads it: "2-L/1-XL".
 * Orders whose bought or delivered step is tapped are left out, as in
 * `piecesToOrder`. Empty when there are none.
 */
export function sleepSizesToOrder(
  sleepToOrder: SleepToOrder[],
  marked: string[],
): string {
  const totals: Record<string, number> = {};
  for (const { orderId, sizes } of sleepToOrder) {
    if (
      marked.includes(`${orderId}:wholesale_bought`) ||
      marked.includes(`${orderId}:delivered`)
    ) {
      continue;
    }
    for (const [size, count] of Object.entries(sizes)) {
      totals[size] = (totals[size] ?? 0) + count;
    }
  }
  const rank = (size: string) => {
    const at = SIZE_ORDER.indexOf(size);
    return at === -1 ? SIZE_ORDER.length : at;
  };
  return Object.entries(totals)
    .sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
    .map(([size, count]) => `${count}-${size}`)
    .join("/");
}

/** Whether a line comes from the wholesaler: one with no product row (the
 * lighter) does not. */
function isWholesale(item: { slug: string | null }): boolean {
  return item.slug !== null && !notWholesale.includes(item.slug);
}

/** Garments in an order that come from the wholesaler. */
export function wholesalePieces(order: Pick<ProfitOrder, "items">): number {
  return order.items.reduce(
    (sum, item) => (isWholesale(item) ? sum + item.quantity : sum),
    0,
  );
}

/**
 * The wholesaler lines the founder has tapped green, added up by product and
 * size: what to put in the cart. `pieces` is the total.
 */
export function greenWholesaleList(
  items: WholesaleItem[],
  marked: string[],
): { lines: Omit<WholesaleItem, "id">[]; pieces: number } {
  const lines = new Map<string, Omit<WholesaleItem, "id">>();
  let pieces = 0;
  for (const item of items) {
    if (!marked.includes(item.id)) continue;
    pieces += item.quantity;
    const key = `${item.name}\u0000${item.size}`;
    const line = lines.get(key);
    if (line) line.quantity += item.quantity;
    else {
      lines.set(key, {
        name: item.name,
        size: item.size,
        quantity: item.quantity,
      });
    }
  }
  return {
    lines: [...lines.values()].sort(
      (a, b) => a.name.localeCompare(b.name) || a.size.localeCompare(b.size),
    ),
    pieces,
  };
}

/**
 * Pieces still to order: those of orders whose bought and delivered steps have
 * not been tapped. The taps are the founder's own (see marked-items.ts), so this
 * runs where they are kept, with their ids.
 */
export function piecesToOrder(toOrder: ToOrder[], marked: string[]): number {
  return toOrder.reduce(
    (sum, { orderId, pieces }) =>
      marked.includes(`${orderId}:wholesale_bought`) ||
      marked.includes(`${orderId}:delivered`)
        ? sum
        : sum + pieces,
    0,
  );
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
