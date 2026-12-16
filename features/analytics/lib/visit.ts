import { z } from "zod";

/** A tab left open and watched longer than this counts as this long. */
export const MAX_VISIT_SECONDS = 3600;

// The founder's own pages are not visits.
const UNCOUNTED = /^\/(admin|stork)(\/|$)/;

export function isCountedPath(path: string): boolean {
  return /^\/[a-z0-9\-/]{0,80}$/.test(path) && !UNCOUNTED.test(path);
}

export const visitSchema = z.object({
  id: z.uuid(),
  sittingId: z.uuid(),
  path: z.string().refine(isCountedPath),
  seconds: z.number().int().min(1).max(MAX_VISIT_SECONDS),
});

export type Visit = z.infer<typeof visitSchema>;
