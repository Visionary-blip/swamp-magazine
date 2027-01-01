"use client";

import { useEffect, useState } from "react";

import { BotchedDialog, useCart } from "@/features/cart";
import {
  BOTCHED_SIZE,
  botchedBaseSize,
  botchedOffered,
  botchedSize,
} from "@/lib/checkout/botched";
import { designsFor, offeredSizes, withDesign } from "@/lib/checkout/designs";

import type { CatalogProduct } from "../../lib/catalog";
import { storefrontCopy } from "../../lib/storefront-copy";

// Tells every other tile that one has been spread.
const OPENED = "swamp:quick-add-opened";

const CHOICE =
  "cursor-pointer px-1.5 py-1 whitespace-nowrap uppercase text-brand-red transition-colors duration-200 hover:text-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none disabled:cursor-not-allowed disabled:line-through disabled:opacity-40 disabled:hover:text-brand-red";

// Desktop only: pointing at a garment in the grid offers to put it in the cart
// without opening its page. The button spreads into the sizes (after the
// designs, on a garment that has them), and a size puts it in. The tile it sits
// under is a `group/tile`.
export function QuickAdd({ product }: { product: CatalogProduct }) {
  const cart = useCart();
  const [open, setOpen] = useState(false);
  const [design, setDesign] = useState<string | null>(null);
  const [fitting, setFitting] = useState(false);

  // A spread stays as it was left, design and all, when the pointer moves off:
  // coming back picks up there. Only throwing in a different garment closes it.
  useEffect(() => {
    function onOpen(event: Event) {
      if ((event as CustomEvent<string>).detail === product.slug) return;
      setOpen(false);
      setDesign(null);
    }
    window.addEventListener(OPENED, onOpen);
    return () => window.removeEventListener(OPENED, onOpen);
  }, [product.slug]);

  function spread() {
    window.dispatchEvent(new CustomEvent(OPENED, { detail: product.slug }));
    setOpen(true);
  }

  // The same sizes the product page sells: see CheckoutForm.
  const offered = offeredSizes(product.slug);
  const plain = product.variants.filter(
    (variant) => !offered || offered.includes(variant.size),
  );
  const baseName = botchedOffered(product.slug)
    ? botchedBaseSize(plain.map((variant) => variant.size))
    : null;
  const base = plain.find((variant) => variant.size === baseName);
  const sizes = base
    ? [...plain, { size: BOTCHED_SIZE, soldOut: base.soldOut }]
    : plain;
  const designs = designsFor(product.slug);

  function add(size: string) {
    cart.addItem({
      slug: product.slug,
      size: design ? withDesign(size, design) : size,
      // A design is part of the size text, so the cart cannot switch sizes.
      sizes: designs.length > 0 ? [] : sizes,
      quantity: 1,
      name: product.name,
      priceCents: product.priceCents,
      cutoutUrl: product.cutout?.url ?? null,
      cutoutAlt: product.cutout?.alt ?? "",
    });
    setOpen(false);
    setDesign(null);
  }

  // Nothing to throw in: every size gone (a full waitlist reads the same).
  if (plain.every((variant) => variant.soldOut)) return null;

  return (
    // The padding bridges the gap to the tile, so the pointer can get here
    // without leaving it.
    <div className="invisible absolute top-full left-1/2 z-10 hidden w-max max-w-[16rem] -translate-x-1/2 pt-0.5 group-focus-within/tile:visible group-hover/tile:visible group-data-[piled=true]/issue:!invisible md:block">
      <div className="flex flex-wrap items-center justify-center rounded-3xl bg-ink/95 font-display text-base tracking-[0.05em] uppercase">
        {!open ? (
          <button
            type="button"
            onClick={spread}
            className="cursor-pointer rounded-full border border-brand-red px-4 py-1 whitespace-nowrap uppercase text-brand-red transition-colors duration-200 hover:border-brand-yellow hover:text-brand-yellow focus-visible:border-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none"
          >
            {storefrontCopy.quickAdd}
          </button>
        ) : designs.length > 0 && !design ? (
          designs.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setDesign(option)}
              className={CHOICE}
            >
              {option}
            </button>
          ))
        ) : (
          sizes.map((option) => (
            <button
              key={option.size}
              type="button"
              disabled={option.soldOut}
              aria-label={`Add ${product.name}, size ${option.size}`}
              onClick={() => {
                // B asks for height and how botched first, as on its page.
                if (option.size === BOTCHED_SIZE) setFitting(true);
                else add(option.size);
              }}
              className={CHOICE}
            >
              {option.size}
            </button>
          ))
        )}
      </div>
      {fitting ? (
        <BotchedDialog
          initial={null}
          onDone={(fit) => {
            add(botchedSize(fit));
            setFitting(false);
          }}
          onCancel={() => setFitting(false)}
        />
      ) : null}
    </div>
  );
}
