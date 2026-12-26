import type { DeliveryMethod } from "@/actions/create-checkout-session";
import { shippingRateCents } from "@/lib/checkout/shipping";

import { formatUsd, orderCopy } from "./order-copy";

// The two ways to receive an order, as the product page and the cart page both
// offer them. The shipping price depends on what the order comes to.
export function deliveryOptions(subtotalCents: number): {
  value: DeliveryMethod;
  label: string;
  price: string;
}[] {
  return [
    { value: "pickup", label: orderCopy.pickup, price: orderCopy.free },
    {
      value: "shipping",
      label: orderCopy.shipping,
      price: formatUsd(shippingRateCents(subtotalCents)),
    },
  ];
}
