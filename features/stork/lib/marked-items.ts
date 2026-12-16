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

/** What an item is saved as once acquired: checked off, no longer counted. */
export function boughtMark(id: string): string {
  return `bought:${id}`;
}

/** Whether every one of these items is both acquired and printed. */
export function allReady(marked: string[], itemIds: string[]): boolean {
  return (
    itemIds.length > 0 &&
    itemIds.every(
      (id) =>
        marked.includes(boughtMark(id)) && marked.includes(`printed:${id}`),
    )
  );
}

/** The ACQUIRED button: checks an item off, tapped or not, or takes that back. */
export function toggleBought(marked: string[], id: string): string[] {
  const bought = boughtMark(id);
  return marked.includes(bought)
    ? marked.filter((other) => other !== bought)
    : [...marked.filter((other) => other !== id), bought];
}

/** A tap. On a bought item it takes the check back, leaving the item tapped. */
export function toggleMarked(marked: string[], id: string): string[] {
  if (marked.includes(boughtMark(id))) {
    return [...marked.filter((other) => other !== boughtMark(id)), id];
  }
  return marked.includes(id)
    ? marked.filter((other) => other !== id)
    : [...marked, id];
}
