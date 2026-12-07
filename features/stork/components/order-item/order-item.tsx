"use client";

import { useSyncExternalStore } from "react";

import {
  MARKED_ITEMS_KEY,
  parseMarked,
  toggleMarked,
} from "../../lib/marked-items";

// localStorage does not tell its own tab about a write, so one is announced.
const CHANGED = "stork-marked-items-changed";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

function read(): string | null {
  try {
    return window.localStorage.getItem(MARKED_ITEMS_KEY);
  } catch {
    // Storage blocked (private browsing): marks just last until the next reload.
    return null;
  }
}

function toggle(id: string) {
  try {
    window.localStorage.setItem(
      MARKED_ITEMS_KEY,
      JSON.stringify(toggleMarked(parseMarked(read()), id)),
    );
    window.dispatchEvent(new Event(CHANGED));
  } catch {
    // Nothing to save to.
  }
}

/** One line of an order. Tap it to mark it green, tap again to undo; the mark is
 * kept on this device. The server renders it unmarked, then the stored marks
 * apply. */
export function OrderItem({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) {
  const marked = useSyncExternalStore(
    subscribe,
    () => parseMarked(read()).includes(id),
    () => false,
  );

  return (
    <button
      type="button"
      aria-pressed={marked}
      onClick={() => toggle(id)}
      className={`text-left font-body text-base transition-colors duration-200 focus-visible:outline-none focus-visible:underline ${
        marked ? "text-brand-green" : "text-cream"
      }`}
    >
      {children}
    </button>
  );
}
