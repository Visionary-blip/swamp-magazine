"use server";

import { subscribeSchema } from "@/features/coming-soon/lib/subscribe-schema";
import { createAdminClient } from "@/lib/supabase/admin";
import { getWaitlistRule } from "@/lib/waitlist";

const DUPLICATE_KEY_VIOLATION = "23505";

export type JoinWaitlistResult =
  | { status: "success" }
  | { status: "error"; reason: "invalid-email" | "server-error" };

export async function joinWaitlist(
  slug: string,
  email: string,
): Promise<JoinWaitlistResult> {
  const parsed = subscribeSchema.shape.email.safeParse(email);
  if (!parsed.success) return { status: "error", reason: "invalid-email" };
  // The slug crosses the network too: only real waitlist garments get rows.
  if (!getWaitlistRule(slug)) {
    return { status: "error", reason: "server-error" };
  }

  try {
    const { error } = await createAdminClient()
      .from("waitlist_signups")
      .insert({ product_slug: slug, email: parsed.data });
    if (error && error.code !== DUPLICATE_KEY_VIOLATION) {
      console.error("[WAITLIST_SIGNUP]", error.code, error.message);
      return { status: "error", reason: "server-error" };
    }
    return { status: "success" };
  } catch (error) {
    console.error("[WAITLIST_SIGNUP]", error);
    return { status: "error", reason: "server-error" };
  }
}
