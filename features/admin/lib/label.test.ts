import { describe, expect, it } from "vitest";

import { toLabelAddress, toSheets } from "./label";
import type { AdminOrder } from "./orders";

const order: AdminOrder = {
  id: "order",
  status: "paid",
  deliveryMethod: "shipping",
  customerName: "Sam Gator",
  customerEmail: null,
  customerPhone: null,
  shippingAddress: {
    line1: "1 Swamp Rd",
    line2: null,
    city: "Gainesville",
    state: "FL",
    postalCode: "32601",
    country: "US",
  },
  amountTotalCents: null,
  stripePaymentIntentId: null,
  createdAt: "2026-12-26T00:00:00Z",
  items: [],
};

describe("toLabelAddress", () => {
  it("stacks the address and skips empty lines", () => {
    expect(toLabelAddress(order)).toBe(
      "Sam Gator\n1 Swamp Rd\nGainesville, FL 32601",
    );
  });

  it("falls back to the name when there is no address", () => {
    expect(toLabelAddress({ ...order, shippingAddress: null })).toBe(
      "Sam Gator",
    );
  });
});

describe("toSheets", () => {
  it("makes a sheet per label and repeats the images", () => {
    expect(toSheets(["a"], ["x", "y"])).toEqual([
      { image: "a", label: "x" },
      { image: "a", label: "y" },
    ]);
  });

  it("keeps one blank sheet when nothing is dropped", () => {
    expect(toSheets([], [])).toEqual([{ image: null, label: null }]);
  });
});
