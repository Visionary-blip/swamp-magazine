"use client";

import { cn } from "@/lib/utils";

import { useBought, useMarked } from "../../lib/use-marked";

/** Two straight strokes with square ends; the ✓ character is drawn like a brush. */
function Check() {
  return (
    <svg
      role="img"
      aria-label="acquired"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="ml-1.5 inline-block size-4 align-[-0.15em]"
    >
      <polyline points="2,8.5 6,12.5 14,3.5" />
    </svg>
  );
}

/**
 * One line of an order. Tap it to mark it, green or blue, tap again to undo.
 * ACQUIRED beside it says the piece is in hand: the line keeps its color and
 * gets a check, until either one is tapped again.
 */
export function OrderItem({
  id,
  tone = "green",
  children,
}: {
  id: string;
  tone?: "green" | "blue";
  children: React.ReactNode;
}) {
  const [tapped, toggle] = useMarked(id);
  const [bought, toggleAcquired] = useBought(id);
  const blue = tone === "blue";

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <button
        type="button"
        aria-pressed={tapped || bought}
        onClick={toggle}
        className={cn(
          "text-left font-body text-base transition-colors duration-200 focus-visible:underline focus-visible:outline-none",
          tapped || bought
            ? blue
              ? "text-brand-blue"
              : "text-brand-green"
            : "text-cream group-data-[done]/log:text-brand-green",
        )}
      >
        {children}
        {bought ? <Check /> : null}
      </button>
      <button
        type="button"
        aria-pressed={bought}
        onClick={toggleAcquired}
        className={cn(
          "rounded-full border px-3 py-1.5 font-display text-xs leading-none tracking-[0.1em] transition-colors duration-200 focus-visible:border-brand-yellow focus-visible:outline-none",
          bought
            ? blue
              ? "border-brand-blue bg-brand-blue text-ink"
              : "border-brand-green bg-brand-green text-ink"
            : "border-brand-red/35 text-brand-red/50 group-data-[done]/log:border-brand-green/35 group-data-[done]/log:text-brand-green/50",
        )}
      >
        ACQUIRED
      </button>
    </div>
  );
}
