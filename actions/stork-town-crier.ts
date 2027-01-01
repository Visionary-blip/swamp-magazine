"use server";

import { z } from "zod";

import { TownCrierEmail } from "@/emails/town-crier";
import { sendToList, type SendToListResult } from "@/lib/send-to-list.server";
import { hasStorkAccess } from "@/lib/stork-pass.server";

export type TownCrierResult =
  | SendToListResult
  | { status: "error"; reason: "not-authorized" | "invalid-input" };

const inputSchema = z.object({
  sendId: z.uuid(),
  // One line: a break has no place in a mail header.
  subject: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .regex(/^[^\r\n]*$/),
  message: z.string().trim().min(1).max(5000),
});

/** Emails what was typed to everyone still on the list. */
export async function cryToTown(
  sendId: string,
  subject: string,
  message: string,
): Promise<TownCrierResult> {
  // A server action is a public endpoint: the page's guard does not cover it,
  // and this one mails every subscriber.
  if (!(await hasStorkAccess())) {
    return { status: "error", reason: "not-authorized" };
  }

  const input = inputSchema.safeParse({ sendId, subject, message });
  if (!input.success) return { status: "error", reason: "invalid-input" };

  return sendToList(input.data.sendId, input.data.subject, (unsubscribeUrl) =>
    TownCrierEmail({ message: input.data.message, unsubscribeUrl }),
  );
}
