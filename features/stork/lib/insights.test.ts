import { describe, expect, it } from "vitest";

import { computeInsights, type InsightOrder } from "./insights";

const order = (over: Partial<InsightOrder>): InsightOrder => ({
  paid: true,
  shipped: false,
  // A Tuesday, 8pm in New York.
  createdAt: "2026-12-16T01:00:00Z",
  items: [{ name: "Dog Tee", quantity: 1 }],
  ...over,
});

describe("computeInsights", () => {
  it("sets unpaid checkouts beside what sold, and keeps them out of the rest", () => {
    const { unpaid, basket } = computeInsights([
      order({}),
      order({ paid: false }),
      order({ paid: false }),
    ]);
    expect(unpaid).toEqual({
      checkouts: 2,
      products: [{ name: "Dog Tee", checkouts: 2, sold: 1 }],
    });
    expect(basket.map((size) => size.orders)).toEqual([1, 0, 0]);
  });

  it("reads the day and time on the founder's clock", () => {
    const { days, times } = computeInsights([
      order({}),
      // 2am in New York.
      order({ createdAt: "2026-12-16T07:00:00Z" }),
    ]);
    expect(days.filter((day) => day.orders > 0)).toEqual([
      { label: "Tue", orders: 1 },
      { label: "Wed", orders: 1 },
    ]);
    expect(times.map((time) => time.orders)).toEqual([0, 0, 1, 1]);
  });

  it("counts pairs bought together and who ships", () => {
    const { together, delivery, basket } = computeInsights([
      order({
        shipped: true,
        items: [
          { name: "FC Tee", quantity: 2 },
          { name: "Dog Tee", quantity: 1 },
        ],
      }),
      order({}),
    ]);
    expect(together).toEqual([{ names: ["Dog Tee", "FC Tee"], orders: 1 }]);
    expect(basket.map((size) => size.orders)).toEqual([1, 0, 1]);
    expect(delivery).toEqual({
      shipped: 1,
      pickup: 1,
      products: [
        { name: "Dog Tee", shipped: 1, pickup: 1 },
        { name: "FC Tee", shipped: 2, pickup: 0 },
      ],
    });
  });
});
