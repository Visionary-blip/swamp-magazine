import { describe, expect, it } from "vitest";

import { countSpotsLeft } from "./waitlist";

const rule = {
  slots: 2,
  filledForOpeningsBefore: "2027-01-01T00:00:00Z",
};
const later = new Date("2027-01-04T00:00:00Z");

describe("countSpotsLeft", () => {
  it("counts down from two as orders are paid", () => {
    expect(countSpotsLeft({ ...rule, taken: 0, openingStart: later })).toBe(2);
    expect(countSpotsLeft({ ...rule, taken: 1, openingStart: later })).toBe(1);
  });

  it("never goes below zero", () => {
    expect(countSpotsLeft({ ...rule, taken: 3, openingStart: later })).toBe(0);
  });

  it("is full for an opening the founder filled himself", () => {
    const openingStart = new Date("2026-12-20T00:00:00Z");
    expect(countSpotsLeft({ ...rule, taken: 0, openingStart })).toBe(0);
  });
});
