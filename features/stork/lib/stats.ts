// Who has bought, where it went and what sold, as Stork's stats page shows it.
// Pure, so the counting is testable without a database.

import { US_STATES } from "./us-states";

export type StatsOrder = {
  email: string | null;
  name: string | null;
  shipped: boolean;
  /** The shipping address's state, however the wallet spelled it. */
  state: string | null;
  items: { name: string; quantity: number }[];
};

export type Stats = {
  buyers: number;
  /** Buyers with at least one shipped order. */
  shippingBuyers: number;
  /** Two-letter codes of the states something has shipped to, with buyers. */
  states: { code: string; name: string; buyers: number }[];
  products: { name: string; pieces: number; orders: number }[];
};

function stateCode(value: string | null): string | null {
  const wanted = value?.trim().toUpperCase();
  return (
    US_STATES.find(
      (state) => state.code === wanted || state.name.toUpperCase() === wanted,
    )?.code ?? null
  );
}

/** Expects paid orders only, with test purchases already left out. */
export function computeStats(orders: StatsOrder[]): Stats {
  const buyers = new Set<string>();
  const shipping = new Set<string>();
  const byState = new Map<string, Set<string>>();
  const byProduct = new Map<string, { pieces: number; orders: number }>();

  orders.forEach((order, index) => {
    // One person is one email; an order with neither counts on its own.
    const who = (order.email ?? order.name ?? `order ${index}`)
      .trim()
      .toLowerCase();
    buyers.add(who);
    if (order.shipped) {
      shipping.add(who);
      const code = stateCode(order.state);
      if (code) byState.set(code, (byState.get(code) ?? new Set()).add(who));
    }
    const counted = new Set<string>();
    for (const item of order.items) {
      const total = byProduct.get(item.name) ?? { pieces: 0, orders: 0 };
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
