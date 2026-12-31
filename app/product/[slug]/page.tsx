import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { AdminPreviewBar, getStorefrontMode } from "@/features/admin";
import {
  ProductScreen,
  getCatalog,
  getProduct,
  getProductNeighbors,
} from "@/features/storefront";
import { isOrderingClosed } from "@/lib/order-capacity.server";

// Same gate as "/": product pages must not leak an unreleased drop, and
// inventory-driven sold-out states need per-request reads.
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  return {
    title: product
      ? `${product.name.toUpperCase()} — SWAMP MAGAZINE`
      : "SWAMP MAGAZINE",
  };
}

export default async function ProductPage({
  params,
}: PageProps<"/product/[slug]">) {
  const mode = await getStorefrontMode();
  if (mode !== "live") redirect("/");
  // Closed, the page still shows and the cart still fills; only paying is off.
  const viewOnly = await isOrderingClosed();

  const { slug } = await params;
  const [product, catalog] = await Promise.all([
    getProduct(slug),
    getCatalog(),
  ]);
  if (!product) notFound();

  return (
    <>
      <AdminPreviewBar />
      <ProductScreen
        product={product}
        neighbors={getProductNeighbors(catalog, slug)}
        viewOnly={viewOnly}
      />
    </>
  );
}
