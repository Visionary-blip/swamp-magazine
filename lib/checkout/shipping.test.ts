import { describe, expect, it } from "vitest";

import { shippingRateCents } from "./shipping";

describe("shippingRateCents", () => {
  it("is $8 up to and including $75", () => {
    expect(shippingRateCents(2500)).toBe(800);
    expect(shippingRateCents(7500)).toBe(800);
  });

  it("is $5 above $75", () => {
    expect(shippingRateCents(7501)).toBe(500);
    expect(shippingRateCents(10000)).toBe(500);
  });
});
