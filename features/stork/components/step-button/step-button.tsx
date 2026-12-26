"use client";

import { cn } from "@/lib/utils";

/** A small pill tapped filled to say a step is done, and again to undo. */
export function StepButton({
  pressed,
  onClick,
  blue = false,
  label,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  blue?: boolean;
  /** The name of a button that shows only an icon. */
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "flex items-center justify-center rounded-full border px-3 py-1.5 font-display text-xs leading-none tracking-[0.1em] transition-colors duration-200 focus-visible:border-brand-yellow focus-visible:outline-none",
        pressed
          ? blue
            ? "border-brand-blue bg-brand-blue text-ink"
            : "border-brand-green bg-brand-green text-ink"
          : "border-brand-red/35 text-brand-red/50 group-data-[done]/log:border-brand-green/35 group-data-[done]/log:text-brand-green/50",
      )}
    >
      {children}
    </button>
  );
}
