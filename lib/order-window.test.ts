import { describe, expect, it } from "vitest";

import { getOrderWindow } from "./order-window";

const opened = new Date("2027-01-04T17:00:00Z");

describe("getOrderWindow", () => {
  it("closes a week after it opens", () => {
    const window = getOrderWindow(opened, 7, new Date("2027-01-05T00:00:00Z"));
    expect(window?.closesAt.toISOString()).toBe("2027-01-11T17:00:00.000Z");
  });

  it("keeps the same window after it has closed", () => {
    const window = getOrderWindow(opened, 7, new Date("2027-02-01T00:00:00Z"));
    expect(window?.opensAt).toEqual(opened);
  });

  it("has no window before the drop time, or without one", () => {
    expect(getOrderWindow(opened, 7, new Date("2027-01-01T00:00:00Z"))).toBe(
      null,
    );
    expect(getOrderWindow(null, 7)).toBe(null);
  });
});
