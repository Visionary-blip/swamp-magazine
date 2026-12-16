import { describe, expect, it } from "vitest";

import {
  addStates,
  computeStats,
  formatDuration,
  type StatsOrder,
} from "./stats";

const order = (over: Partial<StatsOrder>): StatsOrder => ({
  email: "elliot@example.com",
  name: "Elliot",
  shipped: true,
  state: "CA",
  items: [{ name: "FC Tee", slug: null, size: "M", quantity: 1 }],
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
      { code: "VA", name: "Virginia", buyers: 1 },
    ]);
  });

  it("counts repeat buyers and lists sizes smallest first", () => {
    const stats = computeStats([
      order({
        items: [{ name: "FC Tee", slug: null, size: "L", quantity: 2 }],
      }),
      order({
        items: [{ name: "Dog Tee", slug: null, size: "XS", quantity: 1 }],
      }),
      order({ email: "b@example.com", items: [] }),
    ]);
    expect(stats.repeatBuyers).toBe(1);
    expect(stats.sizes).toEqual([
      { size: "XS", pieces: 1 },
      { size: "L", pieces: 2 },
    ]);
  });

  it("counts each shirt of a Sleep Shirt pair in its own size", () => {
    const item = {
      name: "Sleep Shirt",
      slug: "sleep-shirt",
      size: "L / EX-MODEL + XL / SWEET DREAMS",
      quantity: 2,
    };
    expect(computeStats([order({ items: [item] })]).sizes).toEqual([
      { size: "L", pieces: 1 },
      { size: "XL", pieces: 1 },
    ]);
  });

  it("ranks products by pieces, counting each order once", () => {
    const stats = computeStats([
      order({
        items: [
          { name: "FC Tee", slug: null, size: "M", quantity: 1 },
          { name: "FC Tee", slug: null, size: "M", quantity: 1 },
          { name: "Dog Tee", slug: null, size: "M", quantity: 3 },
        ],
      }),
    ]);
    expect(stats.products).toEqual([
      { name: "Dog Tee", pieces: 3, orders: 1, sizes: { M: 3 } },
      { name: "FC Tee", pieces: 2, orders: 1, sizes: { M: 2 } },
    ]);
  });

  it("leaves a state off the map when it is not on it", () => {
    expect(computeStats([order({ state: "HI" })]).states).toEqual([]);
  });
});

describe("addStates", () => {
  it("adds typed-in people to the orders' states, largest first", () => {
    const fromOrders = computeStats([order({})]).states;
    expect(addStates(fromOrders, { CA: 1, TX: 5 })).toEqual([
      { code: "TX", name: "Texas", buyers: 5 },
      { code: "CA", name: "California", buyers: 2 },
    ]);
  });
});

describe("formatDuration", () => {
  it("reads in seconds, then minutes", () => {
    expect(formatDuration(44.6)).toBe("45s");
    expect(formatDuration(125)).toBe("2m 05s");
  });
});
