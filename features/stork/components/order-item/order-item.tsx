"use client";

import { useMarked } from "../../lib/use-marked";

/** One line of an order. Tap it to mark it green, tap again to undo. */
export function OrderItem({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) {
  const [marked, toggle] = useMarked(id);

  return (
    <button
      type="button"
      aria-pressed={marked}
      onClick={toggle}
      className={`text-left font-body text-base transition-colors duration-200 focus-visible:outline-none focus-visible:underline ${
        marked ? "text-brand-green" : "text-cream"
      }`}
    >
      {children}
    </button>
  );
}
