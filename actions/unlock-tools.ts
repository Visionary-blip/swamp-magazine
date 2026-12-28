"use server";

import { z } from "zod";

import { enterStorkPassword } from "@/lib/stork-pass.server";

export type UnlockToolsResult =
  | { status: "success" }
  | { status: "error"; reason: "wrong-password" | "invalid-input" };

const inputSchema = z.string().min(1).max(100);

/** Opens Stork to this browser (see lib/stork-pass.server.ts). */
export async function unlockTools(
  password: string,
): Promise<UnlockToolsResult> {
  const input = inputSchema.safeParse(password);
  if (!input.success) return { status: "error", reason: "invalid-input" };

  if (!(await enterStorkPassword(input.data))) {
    // Slows guessing down; a real visitor types it once.
    await new Promise((resolve) => setTimeout(resolve, 800));
    return { status: "error", reason: "wrong-password" };
  }

  return { status: "success" };
}
