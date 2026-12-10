"use client";

import { dials } from "@/config/dials";
import { cn } from "@/lib/utils";

import {
  blueSleepShirts,
  greenWholesaleList,
  type SleepItem,
  type WholesaleItem,
} from "../../lib/profit";
import { buy, useMarkedIds } from "../../lib/use-marked";

function Circles({
  pieces,
  threshold,
  filled,
}: {
  pieces: number;
  threshold: number;
  filled: string;
}) {
  // Past the threshold the row grows, so every tap and untap still moves a dot.
  const circles = Math.max(pieces, threshold);

  return (
    <div
      role="img"
      aria-label={`${pieces} of ${threshold} pieces tapped`}
      className="flex flex-wrap gap-1.5"
    >
      {Array.from({ length: circles }, (_, index) => (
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

/** Says the row's tapped items are bought, which empties its dots. */
function BoughtButton({
  items,
  className,
}: {
  items: { id: string }[];
  className: string;
}) {
  return (
    <button
      type="button"
      onClick={() => buy(items.map((item) => item.id))}
      className={cn(
        "rounded-full border px-4 py-2 font-display text-sm leading-none tracking-[0.1em] transition-colors duration-200 hover:border-brand-yellow hover:text-brand-yellow focus-visible:border-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none",
        className,
      )}
    >
      BOUGHT THIS
    </button>
  );
}

const PILL =
  "rounded-full border px-6 py-3 font-display text-sm leading-none tracking-[0.1em]";

/**
 * One circle per item the founder has tapped: green for the wholesaler's
 * pieces, blue for Sleep Shirts, which are bought elsewhere. With every circle
 * of a row full there are enough to go and buy: green gets a BUY NOW pill that
 * opens the wholesaler, blue a GO TO MICHAEL'S sign. A row with any dots has a
 * BOUGHT THIS button. The taps are his own, so it only fills once the browser
 * has read them.
 */
export function WholesaleMeter({
  wholesaleItems,
  sleepItems,
}: {
  wholesaleItems: WholesaleItem[];
  sleepItems: SleepItem[];
}) {
  const marked = useMarkedIds();
  const { pieces } = greenWholesaleList(wholesaleItems, marked ?? []);
  const { pieces: sleepPieces, sizes: sleepSizes } = blueSleepShirts(
    sleepItems,
    marked ?? [],
  );
  const full = marked !== null && pieces >= dials.wholesaleOrderThreshold;
  const sleepFull =
    marked !== null && sleepPieces >= dials.michaelsOrderThreshold;

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Circles
          pieces={pieces}
          threshold={dials.wholesaleOrderThreshold}
          filled="border-brand-green bg-brand-green"
        />
        {pieces > 0 ? (
          <BoughtButton
            items={wholesaleItems}
            className="border-brand-green text-brand-green"
          />
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Circles
          pieces={sleepPieces}
          threshold={dials.michaelsOrderThreshold}
          filled="border-brand-blue bg-brand-blue"
        />
        {sleepSizes ? (
          <p className="font-display text-base leading-none tracking-[0.08em] text-brand-blue">
            {sleepSizes}
          </p>
        ) : null}
        {sleepPieces > 0 ? (
          <BoughtButton
            items={sleepItems}
            className="border-brand-blue text-brand-blue"
          />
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
