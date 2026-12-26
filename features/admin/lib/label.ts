import type { AdminOrder } from "./orders";

// Spotify's own scannable for "Hey Daddy (Daddy's Home)" on Raymond v Raymond.
// Black bars on white: thermal printers have one ink, and it scans best.
export const spotifyCodeSrc =
  "https://scannables.scdn.co/uri/plain/png/ffffff/black/640/spotify:track:030OCtLMrljNhp8OWHBWW3";

/** The SHIP TO block for an order, one address line per text line. */
export function toLabelAddress(order: AdminOrder): string {
  const address = order.shippingAddress;
  if (!address) return order.customerName ?? "";

  const cityLine = [
    [address.city, address.state].filter(Boolean).join(", "),
    address.postalCode,
  ]
    .filter(Boolean)
    .join(" ");

  return [order.customerName, address.line1, address.line2, cityLine]
    .filter(Boolean)
    .join("\n");
}

export type LabelSheet = { image: string | null; label: string | null };

/**
 * One sheet per shipping label. Images repeat in order, so a single image
 * covers every label. With no labels there is still one sheet per image.
 */
export function toSheets(images: string[], labels: string[]): LabelSheet[] {
  const count = Math.max(images.length, labels.length, 1);

  return Array.from({ length: count }, (_, index) => ({
    image: images.length > 0 ? images[index % images.length] : null,
    label: labels[index] ?? null,
  }));
}
