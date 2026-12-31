import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AdminPreviewBar, getStorefrontMode } from "@/features/admin";
import { AddOnsScreen } from "@/features/checkout";
import { getAddOns } from "@/features/storefront";
import { isOrderingClosed } from "@/lib/order-capacity.server";

// The step between picking clothes and the cart page. Same gate as the cart page: an unreleased drop must not be reachable.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ADD-ONS — SWAMP MAGAZINE",
  robots: { index: false, follow: false },
};

export default async function AddOnsPage() {
  const mode = await getStorefrontMode();
  if (mode !== "live") redirect("/");
  // Closed, the page still shows and the cart still fills; only paying is off.
  const viewOnly = await isOrderingClosed();
  const addOns = await getAddOns();
  return (
    <>
      <AdminPreviewBar />
      <AddOnsScreen addOns={addOns} viewOnly={viewOnly} />
    </>
  );
}
