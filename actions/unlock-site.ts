"use server";

import { cookies } from "next/headers";
import { z } from "zod";

import { passwordMatches } from "@/lib/site-pass";
import {
  currentPassToken,
  currentPassword,
  SITE_PASS_COOKIE,
  SITE_PASS_MAX_AGE_SECONDS,
} from "@/lib/site-pass.server";

export type UnlockSiteResult =
  | { status: "success" }
  | { status: "error"; reason: "wrong-password" | "invalid-input" };

const inputSchema = z.string().min(1).max(100);

/** Lets this browser into the closed site for a month. */
export async function unlockSite(password: string): Promise<UnlockSiteResult> {
  const input = inputSchema.safeParse(password);
  if (!input.success) return { status: "error", reason: "invalid-input" };

  if (!passwordMatches(input.data, currentPassword())) {
    // Slows guessing down; a real visitor types it once.
    await new Promise((resolve) => setTimeout(resolve, 800));
    return { status: "error", reason: "wrong-password" };
  }

  (await cookies()).set(SITE_PASS_COOKIE, currentPassToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SITE_PASS_MAX_AGE_SECONDS,
  });
  return { status: "success" };
}
