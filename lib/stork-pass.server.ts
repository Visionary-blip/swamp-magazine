import "server-only";

import { timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";

import { resolveAdminAccess } from "@/features/admin/lib/admin-guard";
import { serverEnv } from "@/lib/env/server";

import { passToken, passwordMatches } from "./site-pass";

/**
 * Stork's password, the founder's choice (2026-12-28): it alone opens the
 * purchase log, buyers' names and addresses included. Changing it signs out
 * every device that entered the old one.
 */
const STORK_PASSWORD = "djibouti";

const COOKIE = "swamp-stork";
// Long enough that the phone's home-screen Stork does not ask every day.
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

function currentToken(): string {
  return passToken(STORK_PASSWORD, serverEnv.supabaseSecretKey);
}

/** Lets this browser into Stork if `input` is the password. */
export async function enterStorkPassword(input: string): Promise<boolean> {
  if (!passwordMatches(input, STORK_PASSWORD)) return false;
  (await cookies()).set(COOKIE, currentToken(), {
    httpOnly: true,
    secure: !serverEnv.isDevelopment,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
  return true;
}

export async function forgetStorkPassword(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

/** The check every Stork page and action makes: the password was entered here,
 * or this is a signed-in admin. */
export async function hasStorkAccess(): Promise<boolean> {
  try {
    const kept = (await cookies()).get(COOKIE)?.value;
    if (kept) {
      const wanted = Buffer.from(currentToken());
      const given = Buffer.from(kept);
      if (given.length === wanted.length && timingSafeEqual(given, wanted)) {
        return true;
      }
    }
  } catch (error) {
    console.error("[STORK_ACCESS]", error);
    return false;
  }
  return (await resolveAdminAccess()).status === "ok";
}
