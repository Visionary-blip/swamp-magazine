"use client";

import { cn } from "@/lib/utils";

import { ORDER_STAGES, stageLabel } from "../../lib/order-stage";
import { useMarked } from "../../lib/use-marked";

// "to_do" is the state before any step, so it has no button of its own. Buying
// is checked off item by item with each line's ACQUIRED button.
const STEPS = ORDER_STAGES.filter(
  (stage) => stage !== "to_do" && stage !== "wholesale_bought",
);

function StageButton({ orderId, step }: { orderId: string; step: string }) {
  const [marked, toggle] = useMarked(`${orderId}:${step}`);

  return (
    <button
      type="button"
      aria-pressed={marked}
      onClick={toggle}
      className={cn(
        "min-h-12 w-full rounded-full border px-2 py-2 font-display text-sm leading-tight tracking-[0.08em] transition-colors duration-200 focus-visible:border-brand-yellow focus-visible:outline-none",
        !marked
          ? "border-brand-red/35 text-brand-red/50 group-data-[done]/log:border-brand-green/35 group-data-[done]/log:text-brand-green/50"
          : step === "delivered"
            ? "border-brand-green text-brand-green"
            : "border-brand-green bg-brand-green text-ink",
      )}
    >
      {stageLabel[step as keyof typeof stageLabel]}
    </button>
  );
}

/**
 * The steps of a purchase after buying, each tapped green by hand, in any order, and
 * tapped again to undo. They are marks for the founder's own tracking, kept on
 * this device: they do not touch the order itself.
 */
export function StageButtons({ orderId }: { orderId: string }) {
  return (
    <ol className="grid grid-cols-2 gap-2">
      {STEPS.map((step) => (
        <li key={step} className="flex">
          <StageButton orderId={orderId} step={step} />
        </li>
      ))}
    </ol>
  );
}
