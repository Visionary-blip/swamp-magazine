import "server-only";

import { timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";

import { serverEnv } from "@/lib/env/server";

import { passToken, SITE_PASS_COOKIE } from "./site-pass";

/**
 * The password that opens the closed site, set by the founder 2026-12-23. It
 * lives here, not in config/dials.ts, because dials are imported by client code
 * and would carry it to every visitor's browser. The pass lasts only until
 * the next page load (proxy.ts).
 */
const SITE_PASSWORD = "delightful";

export function currentPassword(): string {
  return SITE_PASSWORD;
}

export function currentPassToken(): string {
  return passToken(SITE_PASSWORD, serverEnv.supabaseSecretKey);
}

/** Whether this visitor has entered the password. False outside a request. */
export async function hasSitePass(): Promise<boolean> {
  try {
    const kept = (await cookies()).get(SITE_PASS_COOKIE)?.value;
    if (!kept) return false;
    const wanted = Buffer.from(currentPassToken());
    const given = Buffer.from(kept);
    return given.length === wanted.length && timingSafeEqual(given, wanted);
  } catch {
    return false;
  }
}
