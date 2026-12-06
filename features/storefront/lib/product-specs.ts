// The lines under a product's model sizing in its SPECS panel: what it is made
// of, then how it was printed. The wording is the founder's.
const HANDPRINTED = "Handprinted by one guy in a bed room";

// The cloth, by slug. Anything not listed is a cotton shirt. A product listed as
// null has no fabric line (the founder has not given one), only the printing.
const FABRIC: Record<string, string | null> = {
  "fc-hoodie": "80/20% Cotton/Polyester blend for structure",
  "croc-crop": "50/50 Cotton/Polyester blend for stretch",
  "star-shorts": null,
};
const COTTON = "100% Cotton";

export type SizeChart = {
  /** The sizes, left to right. */
  sizes: string[];
  /** One line per measurement, in inches, one value per size. */
  rows: { label: string; values: number[] }[];
};

// Garment measurements by slug, in whole inches (the founder wants no
// fractions, so the supplier's 13 1/2 and 14 1/4 are rounded to 14). The
// supplier's chart also had a body-length line and XL and 2XL columns; the
// founder dropped them (2026-12-07) -- only chest width laid flat, and only the
// sizes the crop is sold in.
const SIZE_CHARTS: Record<string, SizeChart> = {
  "croc-crop": {
    sizes: ["XS", "S", "M", "L"],
    rows: [{ label: "Chest width, laid flat", values: [14, 14, 15, 16] }],
  },
};

export function getSizeChart(slug: string): SizeChart | null {
  return SIZE_CHARTS[slug] ?? null;
}

export function getProductSpecs(slug: string): string[] {
  const fabric = slug in FABRIC ? FABRIC[slug] : COTTON;
  return fabric ? [fabric, HANDPRINTED] : [HANDPRINTED];
}
