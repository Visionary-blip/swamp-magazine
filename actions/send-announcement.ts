"use server";

import { z } from "zod";

import { dials } from "@/config/dials";
import { DropAnnouncementEmail } from "@/emails/drop-announcement";
import { sendToList, type SendToListResult } from "@/lib/send-to-list.server";

export type SendAnnouncementResult =
  SendToListResult | { status: "error"; reason: "invalid-input" };

export type SendAnnouncementInput = {
  /**
   * Stable id for one composed announcement, reused verbatim on a retry. It
   * becomes the per-batch Resend idempotency key, so re-running after a
   * half-finished send does not mail the first batches twice.
   */
  sendId: string;
  subject: string;
  headline: string;
  body: string;
  /** Where the CTA points; defaults to the storefront root. */
  ctaUrl?: string;
  ctaLabel?: string;
  /** CAN-SPAM postal address. Founder-supplied; see the template's note. */
  postalAddress?: string;
};

// The copy is the founder's and arrives from the admin composer -- no defaults,
// so an empty or accidental invocation mails nobody.
const inputSchema = z.object({
  sendId: z.string().trim().min(1).max(120),
  subject: z.string().trim().min(1).max(200),
  headline: z.string().trim().min(1).max(200),
  body: z.string().trim().min(1),
  ctaUrl: z.url().optional(),
  ctaLabel: z.string().trim().min(1).max(60).optional(),
  postalAddress: z.string().trim().min(1).max(200).optional(),
});

/**
 * Batched drop announcement to every consenting, still-subscribed address.
 *
 * Nothing in the app calls this yet, by design: the send button lands with the
 * admin composer (P4/P5), and whoever mounts it owns the authorization check --
 * this action trusts its caller completely.
 */
export async function sendDropAnnouncement(
  input: SendAnnouncementInput,
): Promise<SendAnnouncementResult> {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) {
    console.error("[ANNOUNCEMENT] rejected input", parsed.error.issues);
    return { status: "error", reason: "invalid-input" };
  }
  const { sendId, subject, headline, body, ctaUrl, ctaLabel, postalAddress } =
    parsed.data;

  return sendToList(sendId, subject, (unsubscribeUrl) =>
    DropAnnouncementEmail({
      headline,
      body,
      shopUrl: ctaUrl ?? dials.canonicalSiteUrl,
      unsubscribeUrl,
      ctaLabel,
      postalAddress,
    }),
  );
}
