import { dials } from "@/config/dials";

// Two tells that need no outside service and ask nothing of a real visitor.
// They stop scripts that fill in every field or post the moment the page loads,
// not someone who writes a bot for this form in particular.

/** A field no person can see or tab to, so anything in it was typed by a script. */
export const TRAP_FIELD = "swamp_extra";
/** Milliseconds the form was on screen, added by the form's own script. */
export const ELAPSED_FIELD = "elapsed_ms";

export type BotVerdict = "person" | "trapped" | "too-fast";

export function judgeSubmission(formData: FormData): BotVerdict {
  if (formData.get(TRAP_FIELD)) return "trapped";

  // Missing reads as 0: a post that never ran the page's script is not a visitor.
  const elapsed = Number(formData.get(ELAPSED_FIELD) ?? 0);
  return elapsed >= dials.signupMinFillMs ? "person" : "too-fast";
}
