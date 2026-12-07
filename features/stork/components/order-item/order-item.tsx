"use client";

import { useState } from "react";

/** One line of an order. Tap it to mark it green, tap again to undo. */
export function OrderItem({ children }: { children: React.ReactNode }) {
  const [marked, setMarked] = useState(false);

  return (
    <button
      type="button"
      aria-pressed={marked}
      onClick={() => setMarked((value) => !value)}
      className={`text-left font-body text-base transition-colors duration-200 focus-visible:outline-none focus-visible:underline ${
        marked ? "text-brand-green" : "text-cream"
      }`}
    >
      {children}
    </button>
  );
}
