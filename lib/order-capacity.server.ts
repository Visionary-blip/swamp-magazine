import "server-only";

import { dials } from "@/config/dials";
import { getOrderWindow } from "@/lib/order-window";
import { getSiteSettings } from "@/lib/site-mode.server";
import { hasSitePass } from "@/lib/site-pass.server";
import { createAdminClient } from "@/lib/supabase/admin";

// Orders that hold a slot. Pending ones do not (abandoned carts would close the
// shop on nobody's money); refunded and canceled ones give the slot back.
const COUNTED_STATUSES = ["paid", "fulfilled", "picked_up"];

// True while the shop is locked, once the window's week is up or its order cap
// is reached, unless the visitor has the closed site's password. Fails open: a
// read error must not shut the shop on a transient blip.
export async function isOrderingClosed(): Promise<boolean> {
  // Someone who has entered the closed site's password sees it as open.
  if (await hasSitePass()) return false;
  if (dials.storeLocked) return true;
  try {
    const { dropAt } = await getSiteSettings();
    const window = getOrderWindow(dropAt, dials.orderWindowDays);
    if (window && Date.now() >= window.closesAt.getTime()) return true;

    let query = createAdminClient()
      .from("orders")
      .select("id", { count: "exact", head: true })
      .in("status", COUNTED_STATUSES);
    // Each window starts its count again from zero.
    if (window) query = query.gte("created_at", window.opensAt.toISOString());

    const { count, error } = await query;
    if (error) {
      console.error("[CAPACITY]", error.code, error.message);
      return false;
    }
    return (count ?? 0) >= dials.orderCapacity;
  } catch (error) {
    console.error("[CAPACITY]", error);
    return false;
  }
}
