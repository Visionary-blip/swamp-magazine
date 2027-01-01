"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { hasStorkAccess } from "@/lib/stork-pass.server";
import { createAdminClient } from "@/lib/supabase/admin";

export type BootSubscriberResult =
  | { status: "success" }
  | {
      status: "error";
      reason: "not-authorized" | "invalid-input" | "server-error";
    };

const idSchema = z.uuid();

/**
 * Takes one person off the list for good. The row is deleted rather than marked
 * unsubscribed, so they can still sign up again themselves.
 */
export async function bootSubscriber(
  id: string,
): Promise<BootSubscriberResult> {
  // A server action is a public endpoint: the page's guard does not cover it.
  if (!(await hasStorkAccess())) {
    return { status: "error", reason: "not-authorized" };
  }

  const parsed = idSchema.safeParse(id);
  if (!parsed.success) return { status: "error", reason: "invalid-input" };

  try {
    const { error } = await createAdminClient()
      .from("subscribers")
      .delete()
      .eq("id", parsed.data);
    if (error) {
      console.error("[STORK_BOOT]", error.code, error.message);
      return { status: "error", reason: "server-error" };
    }
  } catch (error) {
    console.error("[STORK_BOOT]", error);
    return { status: "error", reason: "server-error" };
  }

  revalidatePath("/stork/pulse");
  return { status: "success" };
}
