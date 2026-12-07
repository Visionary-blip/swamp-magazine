"use client";

import { dials } from "@/config/dials";

import { greenWholesaleList, type WholesaleItem } from "../../lib/profit";
import { useMarkedIds } from "../../lib/use-marked";

/**
 * Appears under the wholesaler's link once enough items are tapped green, and
 * opens to what they add up to, for the wholesaler's cart. Silent until the
 * browser has read the taps.
 */
export function WholesaleList({ items }: { items: WholesaleItem[] }) {
  const marked = useMarkedIds();
  if (!marked) return null;

  const { lines, pieces } = greenWholesaleList(items, marked);
  if (pieces < dials.wholesaleOrderThreshold) return null;

  return (
    <details className="group rounded-2xl border border-brand-green">
      <summary className="flex cursor-pointer list-none items-center justify-between p-4 font-display text-sm leading-none tracking-[0.1em] text-brand-green hover:text-brand-yellow focus-visible:text-brand-yellow [&::-webkit-details-marker]:hidden">
        ORDER {pieces} PIECES
        <span
          aria-hidden="true"
          className="transition-transform duration-200 group-open:rotate-180"
        >
          &#9662;
        </span>
      </summary>
      <ul className="flex flex-col gap-1 px-4 pb-4 font-body text-base text-cream">
        {lines.map((line) => (
          <li key={`${line.name}/${line.size}`}>
            {line.quantity} &times; {line.name} ({line.size})
          </li>
        ))}
      </ul>
    </details>
  );
}
