import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getStorefrontMode } from "@/features/admin";
import { LiveLandingScreen } from "@/features/storefront";
import { isOrderingClosed } from "@/lib/order-capacity.server";

// The closed shop's window: anyone may look at the clothes, nobody can open or
// order one. Only while the shop is closed; otherwise "/" is the shop.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "SWAMP MAGAZINE",
  robots: { index: false, follow: false },
};

export default async function DisplayPage() {
  const mode = await getStorefrontMode();
  if (mode !== "live" || !(await isOrderingClosed())) redirect("/");
  return <LiveLandingScreen locked />;
}
