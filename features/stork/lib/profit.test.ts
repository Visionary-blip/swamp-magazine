import { describe, expect, it } from "vitest";

import { computeProfit, PROFIT_STATUSES, type ProfitOrder } from "./profit";

function order(overrides: Partial<ProfitOrder> = {}): ProfitOrder {
  return {
    deliveryMethod: "pickup",
    amountCents: 2500,
    stripeSessionId: "cs_live_1",
    items: [{ slug: "fc-shirt", name: "FC Tee", quantity: 1 }],
    ...overrides,
  };
}

describe("computeProfit", () => {
  it("is zero with no orders", () => {
    expect(computeProfit([])).toEqual({
      grossCents: 0,
      netCents: 0,
      uncosted: [],
    });
  });

  it("takes each item's cost, per unit, off what was paid", () => {
    const profit = computeProfit([
      order(),
      order({
        amountCents: 10000,
        items: [{ slug: "fc-hoodie", name: "FC Hoodie", quantity: 2 }],
      }),
    ]);
    expect(profit.grossCents).toBe(12500);
    expect(profit.netCents).toBe(12500 - 800 - 4800);
  });

  it.each([
    ["fc-shirt", 800],
    ["lurker-tee", 800],
    ["fc-hoodie", 2400],
    ["croc-crop", 1200],
    ["lurker-longsleeve", 600],
    ["college-arch", 700],
    ["dog-tee", 700],
    ["star-shorts", 1600],
    ["sleep-shirt", 400],
  ])("costs %s at %i cents", (slug, cost) => {
    const profit = computeProfit([
      order({ amountCents: 5000, items: [{ slug, name: slug, quantity: 1 }] }),
    ]);
    expect(profit.netCents).toBe(5000 - cost);
  });

  it("takes shipping cost off once per shipped order, not per item", () => {
    const profit = computeProfit([
      order({
        deliveryMethod: "shipping",
        // $15 + $10 for the two-pack, plus the $5 the buyer paid for shipping.
        amountCents: 3000,
        items: [
          { slug: "sleep-shirt", name: "Sleep Shirts", quantity: 1 },
          { slug: "sleep-shirt", name: "Sleep Shirts", quantity: 1 },
        ],
      }),
    ]);
    expect(profit).toEqual({
      grossCents: 3000,
      netCents: 3000 - 800 - 500,
      uncosted: [],
    });
  });

  it("leaves test-mode checkouts out", () => {
    expect(
      computeProfit([order({ stripeSessionId: "cs_test_1" })]).grossCents,
    ).toBe(0);
  });

  it("counts a free order's cost against net", () => {
    const profit = computeProfit([
      order({ amountCents: 0, stripeSessionId: null }),
    ]);
    expect(profit).toMatchObject({ grossCents: 0, netCents: -800 });
  });

  it("names items with no cost instead of guessing one", () => {
    const profit = computeProfit([
      order({
        amountCents: 4000,
        items: [
          { slug: "triple-croc-tee", name: "Triple Croc", quantity: 1 },
          { slug: null, name: "LIL LIGHTER", quantity: 1 },
        ],
      }),
    ]);
    expect(profit).toEqual({
      grossCents: 4000,
      netCents: 4000,
      uncosted: ["LIL LIGHTER", "Triple Croc"],
    });
  });

  it("counts only orders whose money was kept", () => {
    expect(PROFIT_STATUSES).toEqual(["paid", "fulfilled", "picked_up"]);
  });
});
