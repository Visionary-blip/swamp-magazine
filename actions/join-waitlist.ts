"use server";

import { z } from "zod";

import { subscribeSchema } from "@/features/coming-soon/lib/subscribe-schema";
import { createAdminClient } from "@/lib/supabase/admin";
import { getWaitlistRule } from "@/lib/waitlist";

const sizeSchema = z.enum(["XS", "S", "M", "L", "XL"]);

export type JoinWaitlistResult =
  | { status: "success" }
  | { status: "error"; reason: "invalid-email" | "server-error" };

export async function joinWaitlist(
  slug: string,
  email: string,
  size: string,
): Promise<JoinWaitlistResult> {
  const parsed = subscribeSchema.shape.email.safeParse(email);
  if (!parsed.success) return { status: "error", reason: "invalid-email" };
  // The slug and size cross the network too: only real waitlist garments, in
  // a real size, get rows.
  const parsedSize = sizeSchema.safeParse(size);
  if (!getWaitlistRule(slug) || !parsedSize.success) {
    return { status: "error", reason: "server-error" };
  }

  try {
    // Signing up again keeps one place in line and takes the newer size.
    const { error } = await createAdminClient()
      .from("waitlist_signups")
      .upsert(
        { product_slug: slug, email: parsed.data, size: parsedSize.data },
        { onConflict: "product_slug,email" },
      );
    if (error) {
      console.error("[WAITLIST_SIGNUP]", error.code, error.message);
      return { status: "error", reason: "server-error" };
    }
    return { status: "success" };
  } catch (error) {
    console.error("[WAITLIST_SIGNUP]", error);
    return { status: "error", reason: "server-error" };
  }
}
