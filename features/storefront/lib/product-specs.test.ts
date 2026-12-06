import { describe, expect, it } from "vitest";

import { getProductSpecs, getSizeChart } from "./product-specs";

describe("getProductSpecs", () => {
  it("says 100% cotton for a shirt", () => {
    expect(getProductSpecs("dog-tee")).toEqual([
      "100% Cotton",
      "Handprinted by one guy in a bed room",
    ]);
  });

  it("gives the crop its stretch blend", () => {
    expect(getProductSpecs("croc-crop")[0]).toBe(
      "50/50 Cotton/Polyester blend for stretch",
    );
  });

  it("gives the crop a size chart in whole inches, and no other product one", () => {
    const chart = getSizeChart("croc-crop");
    expect(chart?.sizes).toEqual(["XS", "S", "M", "L"]);
    expect(chart?.rows.map((row) => row.label)).toEqual([
      "Chest width, laid flat",
    ]);
    expect(chart?.rows.every((row) => row.values.length === 4)).toBe(true);
    expect(
      chart?.rows.flatMap((row) => row.values).every(Number.isInteger),
    ).toBe(true);
    expect(getSizeChart("dog-tee")).toBeNull();
  });

  it("gives the hoodie its structured blend", () => {
    expect(getProductSpecs("fc-hoodie")[0]).toBe(
      "80/20% Cotton/Polyester blend for structure",
    );
  });

  it("keeps the printing line on a product with no fabric line", () => {
    expect(getProductSpecs("star-shorts")).toEqual([
      "Handprinted by one guy in a bed room",
    ]);
  });
});
