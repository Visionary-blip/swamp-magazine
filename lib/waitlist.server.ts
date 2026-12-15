import "server-only";

import { dials } from "@/config/dials";
import { getOrderWindow } from "@/lib/order-window";
import { getSiteSettings } from "@/lib/site-mode.server";
import { createAdminClient } from "@/lib/supabase/admin";
import { countSpotsLeft, getWaitlistRule, type Waitlist } from "@/lib/waitlist";

const COUNTED_STATUSES = ["paid", "fulfilled", "picked_up"];

// Null for a garment with no waitlist. Fails closed, unlike the order cap: a
// read error must not sell a third of two.
export async function getWaitlist(slug: string): Promise<Waitlist | null> {
  const rule = getWaitlistRule(slug);
  if (!rule) return null;
  const full = { slots: rule.slots, spotsLeft: 0 };

  try {
    const { dropAt } = await getSiteSettings();
    const window = getOrderWindow(dropAt, dials.orderWindowDays);

    let query = createAdminClient()
      .from("order_items")
      .select("quantity, orders!inner(status, created_at), products!inner(slug)")
      .eq("products.slug", slug)
      .in("orders.status", COUNTED_STATUSES);
    if (window) {
      query = query.gte("orders.created_at", window.opensAt.toISOString());
    }

    const { data, error } = await query;
    if (error) {
      console.error("[WAITLIST]", error.code, error.message);
      return full;
    }
    const taken = data.reduce((sum, item) => sum + item.quantity, 0);
    return {
      slots: rule.slots,
      spotsLeft: countSpotsLeft({
        slots: rule.slots,
        taken,
        openingStart: window?.opensAt ?? new Date(),
        filledForOpeningsBefore: rule.filledForOpeningsBefore,
      }),
    };
  } catch (error) {
    console.error("[WAITLIST]", error);
    return full;
  }
}
