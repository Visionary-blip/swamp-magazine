import { describe, expect, it } from "vitest";

import { findGrid, SEATS } from "./model-sheet";

describe("SEATS", () => {
  it("reads left to right, top to bottom", () => {
    expect(SEATS).toHaveLength(16);
    expect([SEATS[0], SEATS[3], SEATS[4], SEATS[15]]).toEqual([
      "1A",
      "1D",
      "2A",
      "4D",
    ]);
  });
});

describe("findGrid", () => {
  it("stops at the first white row under the grid", () => {
    expect(findGrid([false, false, true, true, false])).toEqual({
      top: 0,
      height: 2,
    });
  });

  it("skips a white margin and takes an image with none", () => {
    expect(findGrid([true, false, false])).toEqual({ top: 1, height: 2 });
  });
});
