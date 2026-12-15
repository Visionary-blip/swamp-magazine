// Ordering runs in windows: made to order, so each one is a batch the founder
// prints after it closes. `site_settings.drop_at` is when the current window
// opened -- set by arming a drop time, or by pressing GO LIVE.

const DAY_MS = 24 * 60 * 60 * 1000;

export type OrderWindow = { opensAt: Date; closesAt: Date };

/** Null when no window has started, which leaves ordering with no time limit. */
export function getOrderWindow(
  dropAt: Date | null,
  lengthDays: number,
  now: Date = new Date(),
): OrderWindow | null {
  if (!dropAt || dropAt.getTime() > now.getTime()) return null;
  return {
    opensAt: dropAt,
    closesAt: new Date(dropAt.getTime() + lengthDays * DAY_MS),
  };
}
