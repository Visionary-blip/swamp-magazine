import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AdminPreviewBar, getStorefrontMode } from "@/features/admin";
import { CheckoutScreen } from "@/features/checkout";
import { isOrderingClosed } from "@/lib/order-capacity.server";

// Same gate as the product pages: an unreleased drop must not be reachable.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "CART — SWAMP MAGAZINE",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const mode = await getStorefrontMode();
  if (mode !== "live") redirect("/");
  // Closed, the page still shows and the cart still fills; only paying is off.
  const viewOnly = await isOrderingClosed();
  return (
    <>
      <AdminPreviewBar />
      <CheckoutScreen viewOnly={viewOnly} />
    </>
  );
}
