"use client";

import { dials } from "@/config/dials";
import { cn } from "@/lib/utils";

import { piecesToOrder, type ToOrder } from "../../lib/profit";
import { useMarkedIds } from "../../lib/use-marked";

const CIRCLES = Array.from(
  { length: dials.wholesaleOrderThreshold },
  (_, index) => index,
);

/**
 * One circle per piece waiting to be bought from the wholesaler, green as they
 * fill. With every circle green there are enough to make the order worth
 * placing, and a BUY NOW pill opens the wholesaler. Counted from the founder's
 * own taps, so it only fills once the browser has read them.
 */
export function WholesaleMeter({ toOrder }: { toOrder: ToOrder[] }) {
  const marked = useMarkedIds();
  const pieces = piecesToOrder(toOrder, marked ?? []);
  const full = marked !== null && pieces >= dials.wholesaleOrderThreshold;

  return (
    <div className="flex flex-col items-start gap-3">
      <div
        role="img"
        aria-label={`${Math.min(pieces, CIRCLES.length)} of ${CIRCLES.length} pieces to order`}
        className="flex gap-1.5"
      >
        {CIRCLES.map((index) => (
          <span
            key={index}
            className={cn(
              "size-5 rounded-full border transition-colors duration-200",
              index < pieces
                ? "border-brand-green bg-brand-green"
                : "border-brand-red/35",
            )}
          />
        ))}
      </div>
      {full ? (
        <a
          href={dials.wholesaleUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-brand-green px-6 py-3 font-display text-sm leading-none tracking-[0.1em] text-brand-green transition-colors duration-200 hover:border-brand-yellow hover:text-brand-yellow focus-visible:border-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none"
        >
          BUY NOW
        </a>
      ) : null}
    </div>
  );
}
