"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

import { CartCorner, useCart } from "@/features/cart";
import type { AddOn } from "@/features/storefront";

import { shopHref } from "@/lib/shop-href";
import { cn } from "@/lib/utils";

import { formatUsd } from "../../lib/order-copy";

// The step between the cart corner and the cart page: the add-ons side by side
// over the founder's photograph, each with its own ADD ON button, and CHECKOUT
// below. Add-ons are only sold with a real garment, so an empty cart has
// nothing to do here and moves on.
const TILE_WIDTH =
  "w-[26vw] max-w-[220px] md:w-[min(14vw,22dvh)] md:max-w-none";

const TILE_TEXT =
  "text-center font-display text-base leading-tight tracking-[0.02em] uppercase md:text-3xl";

const ACTION =
  "brat text-brand-red transition-colors duration-200 hover:text-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none";

const subscribeNothing = () => () => {};

export function AddOnsScreen({
  addOns,
  viewOnly = false,
}: {
  addOns: AddOn[];
  viewOnly?: boolean;
}) {
  const router = useRouter();
  const cart = useCart();
  const { items } = cart;
  // The server render sees an empty cart; only once mounted is it the real one.
  const mounted = useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (mounted && items.length === 0) router.replace("/checkout");
  }, [mounted, items.length, router]);

  // One of each at most: the button reads ADDED once it is in the cart, and a
  // second press takes it back out.
  function handleAddOn(addOn: AddOn) {
    if (items.some((item) => item.slug === addOn.slug)) {
      cart.removeItem(addOn.slug, addOn.size);
      return;
    }
    cart.addItem({
      slug: addOn.slug,
      size: addOn.size,
      sizes: [],
      quantity: 1,
      name: addOn.name,
      priceCents: addOn.priceCents,
      cutoutUrl: addOn.cutout?.url ?? null,
      cutoutAlt: addOn.cutout?.alt ?? "",
      addOn: true,
    });
  }

  return (
    <main className="relative isolate flex min-h-dvh flex-col bg-ink">
      <Image
        src="/add-ons/background.webp"
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-ink/40" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-linear-to-t from-ink/70 to-transparent" />
      <div className="flex items-start justify-between gap-4 px-5 py-6 md:px-16 md:py-12">
        <Link
          href={shopHref(viewOnly)}
          className="brat text-brand-red transition-colors duration-200 hover:text-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none"
        >
          BACK
        </Link>
        <CartCorner placement="inline" />
      </div>
      {/* One column with one gap, so the picture, name, price and buttons are
          all the same distance apart; the stack sits low, clear of the music button, with the room above. */}
      <section className="flex grow flex-col items-center justify-end gap-6 px-5 pb-[4.5rem] md:px-16">
        <ul className="flex items-start justify-center gap-4 md:gap-10">
          {addOns.map((addOn) => {
            const added = items.some((item) => item.slug === addOn.slug);
            return (
              <li
                key={addOn.slug}
                className={cn("flex flex-col items-center gap-3", TILE_WIDTH)}
              >
                <div className="relative aspect-square w-full">
                  {addOn.cutout ? (
                    <Image
                      src={addOn.cutout.url}
                      alt={addOn.cutout.alt || addOn.name}
                      fill
                      priority
                      sizes="(min-width: 768px) 15vw, 26vw"
                      className="object-contain drop-shadow-2xl"
                    />
                  ) : null}
                </div>
                <h2 className={cn(TILE_TEXT, "text-brand-red")}>
                  {addOn.name}
                </h2>
                <button
                  type="button"
                  onClick={() => handleAddOn(addOn)}
                  disabled={addOn.soldOut && !added}
                  aria-pressed={added}
                  aria-label={`Add on ${addOn.name}`}
                  className={cn(
                    TILE_TEXT,
                    "cursor-pointer rounded-full border border-current px-3 py-1 whitespace-nowrap text-brand-red transition-colors duration-200 hover:text-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none active:text-brand-yellow disabled:cursor-default",
                    // Yellow once it is in the cart; dim only when there is none.
                    added && "text-brand-yellow",
                    addOn.soldOut && "opacity-50",
                  )}
                >
                  {addOn.soldOut ? "Sold out" : added ? "Added" : "Add on"}
                </button>
                <p className={cn(TILE_TEXT, "text-brand-red")}>
                  {formatUsd(addOn.priceCents)}
                </p>
              </li>
            );
          })}
        </ul>
        <Link href="/checkout" className={ACTION}>
          CHECKOUT
        </Link>
      </section>
    </main>
  );
}
