"use client";

import { useBought, useMarked } from "../../lib/use-marked";

/**
 * One line of an order. Tap it to mark it, green or blue, tap again to undo.
 * Once bought it keeps its color and gets a check; tapping then takes the check
 * back.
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
  const bought = useBought(id);
  const marked = tapped || bought;

  return (
    <button
      type="button"
      aria-pressed={marked}
      onClick={toggle}
      className={`text-left font-body text-base transition-colors duration-200 focus-visible:outline-none focus-visible:underline ${
        marked
          ? tone === "blue"
            ? "text-brand-blue"
            : "text-brand-green"
          : "text-cream"
      }`}
    >
      {children}
      {bought ? <span aria-label="bought"> &#10003;</span> : null}
    </button>
  );
}
