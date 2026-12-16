// Who has bought, where it went and what sold, as Stork's stats page shows it.
// Pure, so the counting is testable without a database.

import { splitDesign } from "@/lib/checkout/designs";

import { US_STATES } from "./us-states";

export type StatsOrder = {
  email: string | null;
  name: string | null;
  shipped: boolean;
  /** The shipping address's state, however the wallet spelled it. */
  state: string | null;
  items: {
    name: string;
    /** Null when the product row is gone. */
    slug: string | null;
    size: string;
    quantity: number;
  }[];
};

// Pickup is handed over in person, so a buyer with no address counts here.
const PICKUP_STATE = "VA";

// Smallest first; anything else (a one-size piece) follows.
const SIZE_ORDER = ["XS", "S", "M", "L", "XL"];

export type Stats = {
  buyers: number;
  /** Buyers with at least one shipped order. */
  shippingBuyers: number;
  /** Buyers with more than one order. */
  repeatBuyers: number;
  /** Pieces bought in each size, smallest size first. */
  sizes: { size: string; pieces: number }[];
  /** The states buyers are in, pickup counting as Virginia. */
  states: { code: string; name: string; buyers: number }[];
  products: {
    name: string;
    pieces: number;
    orders: number;
    /** Pieces by size; a size never bought is absent. */
    sizes: Record<string, number>;
  }[];
};

function stateCode(value: string | null): string | null {
  const wanted = value?.trim().toUpperCase();
  return (
    US_STATES.find(
      (state) => state.code === wanted || state.name.toUpperCase() === wanted,
    )?.code ?? null
  );
}

function sizeRank(size: string): number {
  const rank = SIZE_ORDER.indexOf(size);
  return rank === -1 ? SIZE_ORDER.length : rank;
}

/** Expects paid orders only, with test purchases already left out. */
export function computeStats(orders: StatsOrder[]): Stats {
  const buyers = new Set<string>();
  const shipping = new Set<string>();
  const repeat = new Set<string>();
  const bySize = new Map<string, number>();
  const byState = new Map<string, Set<string>>();
  const byProduct = new Map<
    string,
    { pieces: number; orders: number; sizes: Record<string, number> }
  >();

  orders.forEach((order, index) => {
    // One person is one email; an order with neither counts on its own.
    const who = (order.email ?? order.name ?? `order ${index}`)
      .trim()
      .toLowerCase();
    if (buyers.has(who)) repeat.add(who);
    buyers.add(who);
    if (order.shipped) shipping.add(who);
    const code = order.shipped ? stateCode(order.state) : PICKUP_STATE;
    if (code) byState.set(code, (byState.get(code) ?? new Set()).add(who));
    const counted = new Set<string>();
    for (const item of order.items) {
      // A designed garment's size text also names the design, and a pair line
      // holds two shirts, which may differ in size.
      const shirts = splitDesign(item.slug ?? "", item.size)?.shirts ?? [
        { size: item.size.split(" / ")[0] },
      ];
      const total = byProduct.get(item.name) ?? {
        pieces: 0,
        orders: 0,
        sizes: {},
      };
      for (const { size } of shirts) {
        const pieces = item.quantity / shirts.length;
        bySize.set(size, (bySize.get(size) ?? 0) + pieces);
        total.sizes[size] = (total.sizes[size] ?? 0) + pieces;
      }
      total.pieces += item.quantity;
      // Two sizes of one product in an order are still one order of it.
      if (!counted.has(item.name)) total.orders += 1;
      counted.add(item.name);
      byProduct.set(item.name, total);
    }
  });

  return {
    buyers: buyers.size,
    shippingBuyers: shipping.size,
    repeatBuyers: repeat.size,
    sizes: [...bySize]
      .map(([size, pieces]) => ({ size, pieces }))
      .sort((a, b) => sizeRank(a.size) - sizeRank(b.size)),
    states: US_STATES.filter((state) => byState.has(state.code))
      .map(({ code, name }) => ({
        code,
        name,
        buyers: byState.get(code)?.size ?? 0,
      }))
      .sort((a, b) => b.buyers - a.buyers),
    products: [...byProduct]
      .map(([name, total]) => ({ name, ...total }))
      .sort((a, b) => b.pieces - a.pieces || a.name.localeCompare(b.name)),
  };
}

/** "45s", "2m 05s". */
export function formatDuration(seconds: number): string {
  const whole = Math.round(seconds);
  if (whole < 60) return `${whole}s`;
  return `${Math.floor(whole / 60)}m ${String(whole % 60).padStart(2, "0")}s`;
}

/** The orders' states with the founder's own entries added on. */
export function addStates(
  fromOrders: Stats["states"],
  added: Record<string, number>,
): Stats["states"] {
  return US_STATES.map(({ code, name }) => ({
    code,
    name,
    buyers:
      (fromOrders.find((state) => state.code === code)?.buyers ?? 0) +
      (added[code] ?? 0),
  }))
    .filter((state) => state.buyers > 0)
    .sort((a, b) => b.buyers - a.buyers);
}
