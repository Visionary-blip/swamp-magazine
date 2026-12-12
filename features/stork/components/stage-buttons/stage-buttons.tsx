"use client";

import { cn } from "@/lib/utils";

import { useMarked } from "../../lib/use-marked";

/**
 * The one step of a whole order, tapped by hand and tapped again to undo;
 * buying and printing are marked line by line. A mark for the founder's own
 * tracking, kept on this device: it does not touch the order itself.
 */
export function StageButtons({ orderId }: { orderId: string }) {
  const [marked, toggle] = useMarked(`${orderId}:delivered`);

  return (
    <button
      type="button"
      aria-pressed={marked}
      onClick={toggle}
      className={cn(
        "min-h-12 w-full rounded-full border px-2 py-2 font-display text-sm leading-tight tracking-[0.08em] transition-colors duration-200 focus-visible:border-brand-yellow focus-visible:outline-none",
        marked
          ? "border-brand-green text-brand-green"
          : "border-brand-red/35 text-brand-red/50 group-data-[done]/log:border-brand-green/35 group-data-[done]/log:text-brand-green/50",
      )}
    >
      ORDER DELIVERED
    </button>
  );
}
