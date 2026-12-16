import { describe, expect, it } from "vitest";

import { computeStats, formatDuration, type StatsOrder } from "./stats";

const order = (over: Partial<StatsOrder>): StatsOrder => ({
  email: "elliot@example.com",
  name: "Elliot",
  shipped: true,
  state: "CA",
  items: [{ name: "FC Tee", quantity: 1 }],
  ...over,
});

describe("computeStats", () => {
  it("counts a person once across orders and spellings", () => {
    const stats = computeStats([
      order({}),
      order({ email: "Elliot@example.com", state: "california" }),
      order({ email: "b@example.com", shipped: false, state: null }),
    ]);
    expect(stats.buyers).toBe(2);
    expect(stats.shippingBuyers).toBe(1);
    expect(stats.states).toEqual([
      { code: "CA", name: "California", buyers: 1 },
    ]);
  });

  it("ranks products by pieces, counting each order once", () => {
    const stats = computeStats([
      order({
        items: [
          { name: "FC Tee", quantity: 1 },
          { name: "FC Tee", quantity: 1 },
          { name: "Dog Tee", quantity: 3 },
        ],
      }),
    ]);
    expect(stats.products).toEqual([
      { name: "Dog Tee", pieces: 3, orders: 1 },
      { name: "FC Tee", pieces: 2, orders: 1 },
    ]);
  });

  it("leaves a state off the map when it is not on it", () => {
    expect(computeStats([order({ state: "HI" })]).states).toEqual([]);
  });
});

describe("formatDuration", () => {
  it("reads in seconds, then minutes", () => {
    expect(formatDuration(44.6)).toBe("45s");
    expect(formatDuration(125)).toBe("2m 05s");
  });
});
