import { describe, expect, it } from "vitest";

import { dials } from "@/config/dials";

import {
  computeProfit,
  formatProfit,
  moneyColor,
  greenWholesaleList,
  blueSleepShirts,
  piecesToOrder,
  PROFIT_STATUSES,
  type ProfitOrder,
  toBuyList,
} from "./profit";

function line(
  slug: string | null,
  name: string,
  quantity = 1,
  unitPriceCents = 2500,
  size = "M",
) {
  return { id: `${name}-${size}`, size, slug, name, quantity, unitPriceCents };
}

function order(overrides: Partial<ProfitOrder> = {}): ProfitOrder {
  return {
    id: "order-1",
    delivered: false,
    deliveryMethod: "pickup",
    amountCents: 2500,
    // Entered by hand, so no Stripe fee muddies the sums below.
    stripeSessionId: null,
    items: [line("fc-shirt", "FC Tee")],
    ...overrides,
  };
}

describe("computeProfit", () => {
  it("is zero with no orders", () => {
    expect(computeProfit([])).toEqual({
      grossCents: 0,
      netCents: 0,
      netShippedCents: 0,
      stripeFeeCents: 0,
      uncosted: [],
      products: [],
      orders: {},
      toOrder: [],
      sleepItems: [],
      wholesaleItems: [],
    });
  });

  it("takes each item's cost, per unit, off what was paid", () => {
    const profit = computeProfit([
      order(),
      order({
        amountCents: 10000,
        items: [line("fc-hoodie", "FC Hoodie", 2, 5000)],
      }),
    ]);
    expect(profit.grossCents).toBe(12500);
    expect(profit.netCents).toBe(12500 - 800 - 4800);
  });

  it.each([
    ["fc-shirt", 800],
    ["lurker-tee", 800],
    ["fc-hoodie", 2400],
    ["croc-crop", 700],
    ["lurker-longsleeve", 800],
    ["college-arch", 700],
    ["dog-tee", 700],
    ["star-shorts", 1600],
    ["sleep-shirt", 400],
  ])("costs %s at %i cents", (slug, cost) => {
    const profit = computeProfit([
      order({ amountCents: 5000, items: [line(slug, slug)] }),
    ]);
    expect(profit.netCents).toBe(5000 - cost);
  });

  it("takes a label off once per shipped order, after net", () => {
    const profit = computeProfit([
      order({
        deliveryMethod: "shipping",
        // $15 + $10 for the two-pack, plus the $5 the buyer paid for shipping.
        amountCents: 3000,
        items: [
          line("sleep-shirt", "Sleep Shirts", 1, 1250),
          line("sleep-shirt", "Sleep Shirts", 1, 1250),
        ],
      }),
    ]);
    expect(profit).toMatchObject({
      grossCents: 3000,
      netCents: 3000 - 800,
      netShippedCents: 3000 - 800 - 721,
      uncosted: [],
    });
  });

  it("takes Stripe's fee off each card payment, and no other order", () => {
    const profit = computeProfit([
      order({ id: "card", stripeSessionId: "cs_live_1", amountCents: 3000 }),
      order({ id: "hand" }),
      order({ id: "free", stripeSessionId: "cs_live_2", amountCents: 0 }),
    ]);
    // 2.9% of $30 is 87 cents, plus 30.
    expect(profit.stripeFeeCents).toBe(117);
    expect(profit.orders.card?.netCents).toBe(3000 - 800 - 117);
    expect(profit.orders.hand?.netCents).toBe(2500 - 800);
    expect(profit.netCents).toBe(3000 + 2500 - 800 * 3 - 117);
  });

  it("uses an order's own label cost where one is on record", () => {
    const [id, cents] = Object.entries(dials.shippingLabelCentsByOrder)[0]!;
    const profit = computeProfit([
      order({ id, deliveryMethod: "shipping" }),
      order({ id: "other", deliveryMethod: "shipping" }),
    ]);
    expect(profit.orders[id]?.labelCents).toBe(cents);
    expect(profit.orders.other?.labelCents).toBe(721);
  });

  it("keeps a finished order's lines off the buying lists", () => {
    const { wholesaleItems, sleepItems } = computeProfit([
      order({
        delivered: true,
        items: [
          line("dog-tee", "Dog Tee"),
          line("sleep-shirt", "Sleep Shirts", 1, 1250, "L / EX-MODEL"),
        ],
      }),
    ]);
    expect(wholesaleItems).toEqual([]);
    expect(sleepItems).toEqual([]);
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
        items: [line("vamp-tee", "Vamp Tee"), line(null, "LIL LIGHTER")],
      }),
    ]);
    expect(profit).toMatchObject({
      grossCents: 4000,
      netCents: 4000,
      uncosted: ["LIL LIGHTER", "Vamp Tee"],
    });
  });

  it("gives each product its cost, profit each, and profit from sales", () => {
    const product = (slug: string, priceCents: number, active = true) => ({
      slug,
      name: slug,
      priceCents,
      active,
    });
    const { products } = computeProfit(
      [
        order({
          amountCents: 5500,
          deliveryMethod: "shipping",
          items: [line("fc-shirt", "FC Tee", 2)],
        }),
        order({ amountCents: 0, items: [line("fc-shirt", "FC Tee")] }),
        order({ items: [line(null, "LIL LIGHTER", 1, 500)] }),
      ],
      [
        product("fc-shirt", 2500),
        product("dog-tee", 2500),
        product("vamp-tee", 2000, false),
      ],
    );
    expect(products).toEqual([
      {
        name: "fc-shirt",
        costCents: 800,
        eachCents: 1700,
        sold: 3,
        profitCents: 5000 - 2400,
      },
      {
        name: "dog-tee",
        costCents: 700,
        eachCents: 1800,
        sold: 0,
        profitCents: 0,
      },
      {
        name: "LIL LIGHTER",
        costCents: null,
        eachCents: null,
        sold: 1,
        profitCents: null,
      },
    ]);
  });

  it("gives each order its own profit", () => {
    const { orders } = computeProfit([
      order({
        id: "hoodie",
        amountCents: 5000,
        items: [line("fc-hoodie", "FC Hoodie", 1, 5000)],
      }),
      order({ id: "shipped", deliveryMethod: "shipping", amountCents: 3000 }),
      order({ id: "croc", items: [line("vamp-tee", "Vamp Tee")] }),
      order({ id: "test", stripeSessionId: "cs_test_1" }),
    ]);
    expect(orders).toEqual({
      hoodie: { netCents: 2600, labelCents: 0, uncosted: false },
      shipped: { netCents: 3000 - 800, labelCents: 721, uncosted: false },
      croc: { netCents: 2500, labelCents: 0, uncosted: true },
    });
  });

  it("writes a profit with its sign", () => {
    expect([2600, 0, -800].map(formatProfit)).toEqual(["+$26", "+$0", "-$8"]);
  });

  it("colours money by its sign", () => {
    expect([2600, -800, 0].map((cents) => moneyColor(cents))).toEqual([
      "text-brand-green",
      "text-brand-red",
      "text-cream",
    ]);
  });

  it("counts the pieces to order from the wholesaler", () => {
    const { toOrder } = computeProfit([
      order({
        id: "mixed",
        items: [
          line("fc-hoodie", "FC Hoodie", 2),
          line("sleep-shirt", "Sleep Shirts", 1),
          line("croc-crop", "Croc Crop", 2),
          line("dog-tee", "Dog Tee", 1),
          line(null, "LIL LIGHTER", 3),
        ],
      }),
      order({ id: "inhouse", items: [line("fc-hoodie", "FC Hoodie")] }),
      order({ id: "handed", delivered: true }),
      order({ id: "test", stripeSessionId: "cs_test_1" }),
    ]);
    expect(toOrder.map(({ orderId, pieces }) => [orderId, pieces])).toEqual([
      ["mixed", 2],
      ["mixed", 1],
    ]);
  });

  it("keeps Sleep Shirt lines apart from the wholesale ones", () => {
    const { sleepItems, wholesaleItems } = computeProfit([
      order({
        items: [
          {
            ...line("sleep-shirt", "Sleep Shirts", 1, 1250, "L / EX-MODEL"),
            id: "s",
          },
          { ...line("dog-tee", "Dog Tee", 1, 2500, "M"), id: "d" },
        ],
      }),
    ]);
    expect(sleepItems).toEqual([{ id: "s", sizes: { L: 1 } }]);
    expect(wholesaleItems.map((item) => item.id)).toEqual(["d"]);
  });

  it("counts the blue Sleep Shirts per size, from the lines tapped", () => {
    const shirt = (id: string, size: string, quantity = 1) => ({
      ...line("sleep-shirt", "Sleep Shirts", quantity, 1250, size),
      id,
    });
    const { sleepItems } = computeProfit([
      order({
        id: "a",
        items: [shirt("1", "L / EX-MODEL"), shirt("2", "XL / SWEET DREAMS")],
      }),
      order({ id: "b", items: [shirt("3", "L / SWEET DREAMS")] }),
      // An older line naming a pair, each shirt in the same size.
      order({
        id: "c",
        items: [shirt("4", "XL / EX-MODEL + SWEET DREAMS", 2)],
      }),
    ]);
    expect(blueSleepShirts(sleepItems, ["1", "2", "3", "4"])).toEqual({
      pieces: 5,
      sizes: "2-L/3-XL",
    });
    expect(blueSleepShirts(sleepItems, ["1", "other"])).toEqual({
      pieces: 1,
      sizes: "1-L",
    });
    expect(blueSleepShirts(sleepItems, [])).toEqual({ pieces: 0, sizes: "" });
  });

  it("leaves out bought lines and delivered orders", () => {
    const toOrder = [
      { orderId: "a", itemId: "1", pieces: 4 },
      { orderId: "b", itemId: "2", pieces: 3 },
      { orderId: "c", itemId: "3", pieces: 2 },
      { orderId: "d", itemId: "4", pieces: 1 },
    ];
    expect(piecesToOrder(toOrder, [])).toBe(10);
    expect(
      piecesToOrder(toOrder, [
        "a:wholesale_bought",
        "b:delivered",
        "c:printed",
        "bought:4",
      ]),
    ).toBe(2);
  });

  it("adds the green wholesaler lines up by product and size", () => {
    const { wholesaleItems } = computeProfit([
      order({
        id: "one",
        items: [
          { ...line("croc-crop", "Croc Crop", 2, 2500, "S"), id: "i1" },
          { ...line("fc-hoodie", "FC Hoodie", 1, 5000, "L"), id: "i2" },
          { ...line(null, "LIL LIGHTER", 1, 500, "ONE SIZE"), id: "i3" },
        ],
      }),
      order({
        id: "two",
        items: [
          { ...line("croc-crop", "Croc Crop", 1, 2500, "S"), id: "i4" },
          { ...line("dog-tee", "Dog Tee", 1, 2500, "M"), id: "i5" },
          { ...line("croc-crop", "Croc Crop", 1, 2500, "M"), id: "i6" },
        ],
      }),
    ]);
    expect(wholesaleItems.map((item) => item.id)).toEqual([
      "i1",
      "i4",
      "i5",
      "i6",
    ]);
    expect(
      greenWholesaleList(wholesaleItems, ["i1", "i2", "i3", "i4", "i5", "i6"]),
    ).toEqual({
      pieces: 5,
      lines: [
        { name: "Croc Crop", size: "M", quantity: 1 },
        { name: "Croc Crop", size: "S", quantity: 3 },
        { name: "Dog Tee", size: "M", quantity: 1 },
      ],
    });
    expect(greenWholesaleList(wholesaleItems, [])).toEqual({
      pieces: 0,
      lines: [],
    });
  });

  it("counts only orders whose money was kept", () => {
    expect(PROFIT_STATUSES).toEqual(["paid", "fulfilled", "picked_up"]);
  });
});

describe("toBuyList", () => {
  const item = (itemId: string, orderId = "o") => ({
    orderId,
    itemId,
    name: "FC Tee",
    size: "M",
    pieces: 1,
  });

  it("adds up what is not acquired, leaving out delivered orders", () => {
    const list = toBuyList(
      [item("a"), item("b"), item("c"), item("d", "gone")],
      ["bought:a", "gone:delivered"],
    );
    expect(list).toEqual({
      lines: [{ name: "FC Tee", size: "M", quantity: 2 }],
      pieces: 2,
    });
  });
});
