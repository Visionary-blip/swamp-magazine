// Stripe can only restrict a shipping address by country, so the founder's
// "continental United States" has to be checked here. A block list rather than a
// list of the 48 states + DC: wallets are not guaranteed to hand over two-letter
// codes, and an unrecognised spelling should not turn away a real buyer.
const OUTSIDE_CONTINENTAL = new Set([
  "AK",
  "ALASKA",
  "HI",
  "HAWAII",
  // Territories, for an address entered as a US state.
  "AS",
  "GU",
  "MP",
  "PR",
  "PUERTO RICO",
  "VI",
  // Military post offices.
  "AA",
  "AE",
  "AP",
]);

export function isOutsideContinentalUs(
  state: string | null | undefined,
): boolean {
  return OUTSIDE_CONTINENTAL.has(state?.trim().toUpperCase() ?? "");
}
