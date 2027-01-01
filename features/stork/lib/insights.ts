// What the orders say about what buyers want, beyond the leaderboard. Pure, so
// the counting is testable without a database.

export type InsightOrder = {
  /** False for a checkout that was started and never paid for. */
  paid: boolean;
  shipped: boolean;
  createdAt: string;
  items: { name: string; quantity: number }[];
};

// The founder's clock, so "evening" means their evening wherever this runs.
const TIME_ZONE = "America/New_York";
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const TIMES = [
  { label: "Morning (5am–noon)", from: 5 },
  { label: "Afternoon (noon–5pm)", from: 12 },
  { label: "Evening (5–10pm)", from: 17 },
  { label: "Night (10pm–5am)", from: 22 },
];

export type Insights = {
  /** Checkouts never paid for, and what was in them beside what sold. */
  unpaid: {
    checkouts: number;
    products: { name: string; checkouts: number; sold: number }[];
  };
  /** Paid orders by weekday and by time of day. */
  days: { label: string; orders: number }[];
  times: { label: string; orders: number }[];
  /** Paid orders by how many pieces they hold. */
  basket: { label: string; orders: number }[];
  /** Products that turned up in the same paid order, most often first. */
  together: { names: [string, string]; orders: number }[];
  delivery: {
    shipped: number;
    pickup: number;
    products: { name: string; shipped: number; pickup: number }[];
  };
};

const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  weekday: "short",
  hour: "numeric",
  hourCycle: "h23",
});

function localTime(iso: string): { day: string; hour: number } {
  const parts = clock.formatToParts(new Date(iso));
  return {
    day: parts.find((part) => part.type === "weekday")?.value ?? "",
    hour: Number(parts.find((part) => part.type === "hour")?.value),
  };
}

export function computeInsights(orders: InsightOrder[]): Insights {
  const paid = orders.filter((order) => order.paid);
  const unpaid = orders.filter((order) => !order.paid);
  const namesIn = (order: InsightOrder) =>
    [...new Set(order.items.map((item) => item.name))].sort();

  const started = new Map<string, number>();
  for (const order of unpaid) {
    for (const name of namesIn(order)) {
      started.set(name, (started.get(name) ?? 0) + 1);
    }
  }

  const sold = new Map<string, number>();
  const delivery = new Map<string, { shipped: number; pickup: number }>();
  const pairs = new Map<string, { names: [string, string]; orders: number }>();
  const days = new Map<string, number>();
  const times = TIMES.map(({ label }) => ({ label, orders: 0 }));
  const basket = ["1 piece", "2 pieces", "3 or more"].map((label) => ({
    label,
    orders: 0,
  }));

  for (const order of paid) {
    const { day, hour } = localTime(order.createdAt);
    days.set(day, (days.get(day) ?? 0) + 1);
    // Hours before the first slot belong to the night that began yesterday.
    const slot = TIMES.findLastIndex((time) => hour >= time.from);
    times[slot === -1 ? TIMES.length - 1 : slot].orders += 1;

    const pieces = order.items.reduce((sum, item) => sum + item.quantity, 0);
    if (pieces > 0) basket[Math.min(pieces, 3) - 1].orders += 1;

    for (const item of order.items) {
      sold.set(item.name, (sold.get(item.name) ?? 0) + item.quantity);
      const total = delivery.get(item.name) ?? { shipped: 0, pickup: 0 };
      total[order.shipped ? "shipped" : "pickup"] += item.quantity;
      delivery.set(item.name, total);
    }

    const names = namesIn(order);
    names.forEach((first, index) => {
      for (const second of names.slice(index + 1)) {
        const key = `${first}+${second}`;
        const pair = pairs.get(key) ?? { names: [first, second], orders: 0 };
        pair.orders += 1;
        pairs.set(key, pair);
      }
    });
  }

  const shipped = paid.filter((order) => order.shipped).length;

  return {
    unpaid: {
      checkouts: unpaid.length,
      products: [...started]
        .map(([name, checkouts]) => ({
          name,
          checkouts,
          sold: sold.get(name) ?? 0,
        }))
        .sort(
          (a, b) => b.checkouts - a.checkouts || a.name.localeCompare(b.name),
        ),
    },
    days: DAYS.map((label) => ({ label, orders: days.get(label) ?? 0 })),
    times,
    basket,
    together: [...pairs.values()]
      .sort((a, b) => b.orders - a.orders)
      .slice(0, 5),
    delivery: {
      shipped,
      pickup: paid.length - shipped,
      products: [...delivery]
        .map(([name, total]) => ({ name, ...total }))
        .sort(
          (a, b) =>
            b.shipped + b.pickup - (a.shipped + a.pickup) ||
            a.name.localeCompare(b.name),
        ),
    },
  };
}
