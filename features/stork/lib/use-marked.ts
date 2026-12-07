import { useSyncExternalStore } from "react";

import { MARKED_ITEMS_KEY, parseMarked, toggleMarked } from "./marked-items";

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

/**
 * Whether the founder has tapped this thing green, and how to flip it. The mark
 * is kept on this device. The server renders everything unmarked, then the
 * stored marks apply.
 */
export function useMarked(id: string): [boolean, () => void] {
  const marked = useSyncExternalStore(
    subscribe,
    () => parseMarked(read()).includes(id),
    () => false,
  );
  return [marked, () => toggle(id)];
}
