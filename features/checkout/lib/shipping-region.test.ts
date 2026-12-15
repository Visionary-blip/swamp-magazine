import { describe, expect, it } from "vitest";

import { isOutsideContinentalUs } from "./shipping-region";

describe("isOutsideContinentalUs", () => {
  it("blocks Alaska, Hawaii, territories and military post offices", () => {
    for (const state of ["AK", "HI", "hawaii", " Alaska ", "PR", "GU", "AE"]) {
      expect(isOutsideContinentalUs(state)).toBe(true);
    }
  });

  it("lets the continental states and DC through", () => {
    for (const state of ["VA", "CA", "DC", "Virginia"]) {
      expect(isOutsideContinentalUs(state)).toBe(false);
    }
  });

  it("leaves a missing state to Stripe's own validation", () => {
    expect(isOutsideContinentalUs(undefined)).toBe(false);
    expect(isOutsideContinentalUs("")).toBe(false);
  });
});
