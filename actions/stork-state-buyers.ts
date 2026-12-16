"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { resolveAdminAccess } from "@/features/admin/lib/admin-guard";
import { saveAddedState } from "@/features/stork/lib/purchases";
import { US_STATES } from "@/features/stork/lib/us-states";

export type StateBuyersResult =
  | { status: "success" }
  | {
      status: "error";
      reason: "not-authorized" | "invalid-input" | "server-error";
    };

const inputSchema = z.object({
  code: z.enum(US_STATES.map((state) => state.code)),
  people: z.number().int().min(0).max(100_000),
});

/** Sets how many people the founder has counted by hand in one state. */
export async function setStateBuyers(
  code: string,
  people: number,
): Promise<StateBuyersResult> {
  // A server action is a public endpoint: the page's guard does not cover it.
  const access = await resolveAdminAccess();
  if (access.status !== "ok") {
    return { status: "error", reason: "not-authorized" };
  }

  const input = inputSchema.safeParse({ code, people });
  if (!input.success) return { status: "error", reason: "invalid-input" };

  if (!(await saveAddedState(input.data.code, input.data.people))) {
    return { status: "error", reason: "server-error" };
  }

  revalidatePath("/stork/stats");
  return { status: "success" };
}
