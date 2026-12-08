"use client";

import { dials } from "@/config/dials";
import { cn } from "@/lib/utils";

import {
  piecesToOrder,
  sleepSizesToOrder,
  type SleepToOrder,
  type ToOrder,
} from "../../lib/profit";
import { useMarkedIds } from "../../lib/use-marked";

const WHOLESALE_CIRCLES = Array.from(
  { length: dials.wholesaleOrderThreshold },
  (_, index) => index,
);
const SLEEP_CIRCLES = Array.from(
  { length: dials.michaelsOrderThreshold },
  (_, index) => index,
);

function Circles({
  pieces,
  circles,
  filled,
}: {
  pieces: number;
  circles: number[];
  filled: string;
}) {
  return (
    <div
      role="img"
      aria-label={`${Math.min(pieces, circles.length)} of ${circles.length} pieces to order`}
      className="flex gap-1.5"
    >
      {circles.map((index) => (
        <span
          key={index}
          className={cn(
            "size-5 rounded-full border transition-colors duration-200",
            index < pieces ? filled : "border-brand-red/35",
          )}
        />
      ))}
    </div>
  );
}

const PILL =
  "rounded-full border px-6 py-3 font-display text-sm leading-none tracking-[0.1em]";

/**
 * One circle per piece waiting to be bought, filling as they build up: green for
 * the wholesaler's pieces, blue for Sleep Shirts, which are bought elsewhere.
 * With every circle of a row full there are enough to go and buy: green gets a
 * BUY NOW pill that opens the wholesaler, blue a GO TO MICHAEL'S sign. Counted
 * from the founder's own taps, so it only fills once the browser has read them.
 */
export function WholesaleMeter({
  toOrder,
  sleepToOrder,
}: {
  toOrder: ToOrder[];
  sleepToOrder: SleepToOrder[];
}) {
  const marked = useMarkedIds();
  const pieces = piecesToOrder(toOrder, marked ?? []);
  const sleepPieces = piecesToOrder(sleepToOrder, marked ?? []);
  const sleepSizes = sleepSizesToOrder(sleepToOrder, marked ?? []);
  const full = marked !== null && pieces >= dials.wholesaleOrderThreshold;
  const sleepFull =
    marked !== null && sleepPieces >= dials.michaelsOrderThreshold;

  return (
    <div className="flex flex-col items-start gap-3">
      <Circles
        pieces={pieces}
        circles={WHOLESALE_CIRCLES}
        filled="border-brand-green bg-brand-green"
      />
      <div className="flex items-center gap-3">
        <Circles
          pieces={sleepPieces}
          circles={SLEEP_CIRCLES}
          filled="border-brand-blue bg-brand-blue"
        />
        {sleepSizes ? (
          <p className="font-display text-base leading-none tracking-[0.08em] text-brand-blue">
            {sleepSizes}
          </p>
        ) : null}
      </div>
      {full || sleepFull ? (
        <div className="flex flex-wrap gap-3">
          {full ? (
            <a
              href={dials.wholesaleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                PILL,
                "border-brand-green text-brand-green transition-colors duration-200 hover:border-brand-yellow hover:text-brand-yellow focus-visible:border-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none",
              )}
            >
              BUY NOW
            </a>
          ) : null}
          {sleepFull ? (
            <p
              role="status"
              className={cn(PILL, "border-brand-blue text-brand-blue")}
            >
              GO TO MICHAEL&apos;S
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
