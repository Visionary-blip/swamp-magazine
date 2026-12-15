// Waitlist pieces: a set number of spots per website opening (see
// lib/order-window.ts), however many of each size are asked for.
import { dials } from "@/config/dials";

export type Waitlist = { slots: number; spotsLeft: number };

export function getWaitlistRule(slug: string) {
  return slug in dials.waitlists
    ? dials.waitlists[slug as keyof typeof dials.waitlists]
    : null;
}

export function countSpotsLeft({
  slots,
  taken,
  openingStart,
  filledForOpeningsBefore,
}: {
  slots: number;
  taken: number;
  openingStart: Date;
  filledForOpeningsBefore: string;
}): number {
  // Spots the founder filled himself have no order row to count.
  if (openingStart.getTime() < new Date(filledForOpeningsBefore).getTime()) {
    return 0;
  }
  return Math.max(0, slots - taken);
}
