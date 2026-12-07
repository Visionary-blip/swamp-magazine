// Which order items the founder has tapped green. Kept in the browser's own
// storage, so it survives a reload on that device without a column on the live
// orders table; it does not follow him to another phone or computer.

export const MARKED_ITEMS_KEY = "stork-marked-items";

/** Reads the stored text, tolerating anything a browser might hand back. */
export function parseMarked(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value)
      ? value.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

export function toggleMarked(marked: string[], id: string): string[] {
  return marked.includes(id)
    ? marked.filter((other) => other !== id)
    : [...marked, id];
}
