import "server-only";

import type { ReactNode } from "react";
import { Resend } from "resend";

import { dials } from "@/config/dials";
import {
  buildUnsubscribeUrl,
  splitIntoBatches,
} from "@/lib/announcement-batches";
import { serverEnv } from "@/lib/env/server";
import { createAdminClient } from "@/lib/supabase/admin";

export type SendToListResult =
  | { status: "success"; recipients: number; batches: number }
  | {
      status: "error";
      reason: "no-recipients" | "send-failed" | "server-error";
    };

type Recipient = { id: string; email: string };

// PostgREST caps a plain select at 1000 rows. Paging explicitly means a list
// that outgrows that gets mailed in full instead of silently truncated.
const RECIPIENT_PAGE_SIZE = 1000;

/**
 * One email, batched, to every consenting, still-subscribed address. It checks
 * nobody's permission to send: every caller must.
 *
 * `sendId` is reused verbatim on a retry. It becomes the per-batch Resend
 * idempotency key, so re-running a half-finished send does not mail the first
 * batches twice.
 */
export async function sendToList(
  sendId: string,
  subject: string,
  render: (unsubscribeUrl: string) => ReactNode,
): Promise<SendToListResult> {
  try {
    const recipients = await getRecipients();
    if (recipients.length === 0)
      return { status: "error", reason: "no-recipients" };

    const batches = splitIntoBatches(recipients, dials.announcementBatchSize);
    const resend = new Resend(serverEnv.resendApiKey);
    let delivered = 0;

    for (const [index, batch] of batches.entries()) {
      const { error } = await resend.batch.send(
        batch.map((recipient) => {
          const unsubscribeUrl = buildUnsubscribeUrl(
            dials.canonicalSiteUrl,
            recipient.id,
          );
          return {
            from: serverEnv.resendFrom,
            to: recipient.email,
            subject,
            // Gmail and Apple Mail surface this as a native unsubscribe control;
            // the in-body link (CAN-SPAM) is rendered by the template as well.
            headers: { "List-Unsubscribe": `<${unsubscribeUrl}>` },
            react: render(unsubscribeUrl),
          };
        }),
        { idempotencyKey: `${sendId}:${index}` },
      );

      if (error) {
        // Stop rather than hammer a rate-limited or misconfigured account, and
        // say exactly how far the send got: without this line a resume is a
        // guess, and a guess means somebody gets the email twice.
        console.error(
          "[SEND_TO_LIST] batch",
          index,
          "failed after",
          delivered,
          "of",
          recipients.length,
          "recipients;",
          "retry with the same sendId to skip what already sent —",
          error,
        );
        return { status: "error", reason: "send-failed" };
      }

      delivered += batch.length;
      const isLast = index === batches.length - 1;
      if (!isLast) await sleep(dials.announcementBatchPauseMs);
    }

    console.info(
      "[SEND_TO_LIST] sent",
      delivered,
      "in",
      batches.length,
      "batches",
    );
    return {
      status: "success",
      recipients: delivered,
      batches: batches.length,
    };
  } catch (error) {
    console.error("[SEND_TO_LIST]", error);
    return { status: "error", reason: "server-error" };
  }
}

// Consent is checked here, not at compose time: someone who opted out an hour
// ago must not be in this list, and email_consent false never gets mail at all.
async function getRecipients(): Promise<Recipient[]> {
  const supabase = createAdminClient();
  const recipients: Recipient[] = [];

  for (let page = 0; ; page += 1) {
    const from = page * RECIPIENT_PAGE_SIZE;
    const { data, error } = await supabase
      .from("subscribers")
      .select("id, email")
      .is("unsubscribed_at", null)
      .eq("email_consent", true)
      .order("created_at", { ascending: true })
      .range(from, from + RECIPIENT_PAGE_SIZE - 1);

    if (error) throw new Error(`${error.code}: ${error.message}`);

    const rows = (data ?? []) as Recipient[];
    recipients.push(...rows);
    if (rows.length < RECIPIENT_PAGE_SIZE) return recipients;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
