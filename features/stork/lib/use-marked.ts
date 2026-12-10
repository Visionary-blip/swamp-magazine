import { useMemo, useSyncExternalStore } from "react";

import {
  boughtMark,
  MARKED_ITEMS_KEY,
  markBought,
  parseMarked,
  toggleMarked,
} from "./marked-items";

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

function save(change: (marked: string[]) => string[]) {
  try {
    window.localStorage.setItem(
      MARKED_ITEMS_KEY,
      JSON.stringify(change(parseMarked(read()))),
    );
    window.dispatchEvent(new Event(CHANGED));
  } catch {
    // Nothing to save to.
  }
}

/** Checks off whichever of these items are tapped. */
export function buy(ids: string[]) {
  save((marked) => markBought(marked, ids));
}

/** Whether this item has been checked off as bought. */
export function useBought(id: string): boolean {
  return useSyncExternalStore(
    subscribe,
    () => parseMarked(read()).includes(boughtMark(id)),
    () => false,
  );
}

/** Every mark at once, or null until the browser has been asked (the server
 * render, and the first one in the browser). */
export function useMarkedIds(): string[] | null {
  const raw = useSyncExternalStore(
    subscribe,
    () => read() ?? "",
    () => null,
  );
  return useMemo(() => (raw === null ? null : parseMarked(raw)), [raw]);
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
  return [marked, () => save((all) => toggleMarked(all, id))];
}
