"use client";

import { cn } from "@/lib/utils";

import { useMarked } from "../../lib/use-marked";

function OrderButton({ id, label }: { id: string; label: string }) {
  const [marked, toggle] = useMarked(id);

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
      {label}
    </button>
  );
}

/**
 * The steps of a whole order, tapped by hand and tapped again to undo; buying,
 * printing and heat setting are marked line by line. Only a shipped order goes
 * out in the mail first. Marks for the founder's own tracking, kept on this
 * device: they do not touch the order itself.
 */
export function StageButtons({
  orderId,
  ships,
}: {
  orderId: string;
  ships: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      {ships ? (
        <OrderButton id={`${orderId}:shipped`} label="ORDER SHIPPED OUT" />
      ) : null}
      <OrderButton id={`${orderId}:delivered`} label="ORDER DELIVERED" />
    </div>
  );
}
