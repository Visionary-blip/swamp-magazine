import Image from "next/image";

import { dials } from "@/config/dials";
import { HandoffLink } from "@/features/transition";
import { formatUsd } from "@/lib/money";
import { cn } from "@/lib/utils";

import type { CatalogProduct } from "../../lib/catalog";
import { getGridScaleClass } from "../../lib/cutout-treatment";
import { groupByIssue } from "../../lib/issues";
import { getScatter } from "../../lib/scatter";
import { getProductGallery } from "../../lib/product-gallery";
import { MosaicImage } from "../mosaic-image/mosaic-image";
import { IssueGrid } from "../issue-grid/issue-grid";
import { PhonePile } from "../phone-pile/phone-pile";
import { Reveal } from "../reveal/reveal";

// Every tile on the page is one size: a sixth of the row less its five gaps
// (md:gap-x-8, 2rem). An issue of fewer than six stands centred in its row.
const TILE_WIDTH = "md:w-[calc((100%-10rem)/6)]";

// The founder's arrangement of the upper six on the phone's three-across grid:
// the hoodie in the top right corner, where its hood has nothing above to run
// into, and the dog tee in the place it left. Visual order only: the feed and
// the desktop row keep the catalog's. Anything not listed leads.
const UPPER_ORDER_ON_PHONE: Partial<Record<string, string>> = {
  "fc-hoodie": "max-md:group-data-[view=grid]/landing:order-1",
  "triple-croc-tee": "max-md:group-data-[view=grid]/landing:order-2",
  "sleep-shirt": "max-md:group-data-[view=grid]/landing:order-2",
  "dog-tee": "max-md:group-data-[view=grid]/landing:order-3",
};

// And the Lurker Tee between the longsleeve and the College Arch, on their line:
// the arch gives way by one place.
const AFTER_LURKER_TEE_ON_PHONE = "college-arch";

// The product grid under the hero (six across from md up, three across in a
// phone's grid view): each garment's cutout on ink, the whole tile the link,
// with name and price beneath (the phone's grid keeps them for screen
// readers only). A phone opens on it, as a pile (PhonePile)
// and has no issue headings. It replaces the film-credits index list at
// the founder's request -- the visitor scrolls past the photograph and meets the
// clothes themselves. A product with no cutout uploaded yet still gets a tile
// (name and price on an empty square) rather than vanishing from the shop.
export function CatalogIndex({
  products,
  locked = false,
}: {
  products: CatalogProduct[];
  /** The shop is shut: each garment is under a mosaic and cannot be opened. */
  locked?: boolean;
}) {
  if (products.length === 0) return null;
  const groups = groupByIssue(products);

  return (
    <section
      id="products"
      className="relative bg-ink max-md:group-data-[view=grid]/landing:min-h-dvh max-md:group-data-[view=grid]/landing:flex max-md:group-data-[view=grid]/landing:flex-col max-md:group-data-[view=grid]/landing:justify-center max-md:group-data-[view=grid]/landing:px-2 max-md:group-data-[view=grid]/landing:py-14 md:px-16 md:py-[88px]"
    >
      {groups.map((group, groupIndex) => {
        // Where this issue's tiles start in the whole run, so the entrance
        // delays and the priority image follow the page's order.
        const start = groups
          .slice(0, groupIndex)
          .reduce((count, earlier) => count + earlier.products.length, 0);
        // The National Issue stands centred in its rows (a last row of one or two
        // sits under the middle), and so does any issue of fewer than four.
        const centered = group.centered || group.products.length < 4;
        return (
          <div
            key={group.heading}
            className={cn(
              groupIndex > 0 &&
                "md:mt-24 max-md:group-data-[view=grid]/landing:mt-5",
            )}
          >
            {/* From md up only: a phone runs every issue together. */}
            {group.heading ? (
              <h2 className="mb-16 hidden text-center font-display text-3xl leading-none tracking-[0.05em] text-brand-red md:block">
                {group.heading}
              </h2>
            ) : null}
            {/* A phone gets one garment per screen, each a stop in the
                FeedPager: a swipe lands on the next one. From md up it is the
                six-across grid. */}
            <IssueGrid
              // The centred row is the National issue, the one under the hero.
              holdWhenLeftBelow={centered}
              className={cn(
                "group/issue [&>li]:transition-transform [&>li]:duration-700 [&>li]:ease-out",
                // Unseen on a phone until PhonePile has laid them.
                "max-md:group-not-data-placed/landing:invisible",
                "grid grid-cols-1 max-md:group-data-[view=grid]/landing:grid-cols-3 max-md:group-data-[view=grid]/landing:gap-x-1 max-md:group-data-[view=grid]/landing:gap-y-5 md:gap-x-8",
                // A scattered grid needs the room its tiles drift into.
                dials.scatterProducts ? "md:gap-y-40" : "md:gap-y-16",
                dials.scatterProducts
                  ? "md:grid-cols-6"
                  : "md:flex md:flex-wrap md:justify-center",
              )}
            >
              {group.products.map((product, position) => {
                const index = start + position;
                // The shoot's first portrait frame suits a portrait screen far better
                // than cropping the landscape poster background down to a strip; the
                // poster background is the fallback for a product with no gallery.
                const backdrop =
                  getProductGallery(product.slug)[0]?.src ??
                  product.background?.url;
                const scatter = dials.scatterProducts
                  ? getScatter(product.slug)
                  : null;
                return (
                  <li
                    key={product.slug}
                    style={
                      scatter
                        ? ({
                            "--sx": `${scatter.x}%`,
                            "--sy": `${scatter.y}%`,
                            "--ss": scatter.scale,
                          } as React.CSSProperties)
                        : undefined
                    }
                    // A stop for the phone's FeedPager: one swipe, one product.
                    data-feed-stop
                    data-feed-product
                    className={cn(
                      "relative isolate flex min-h-dvh items-center justify-center overflow-hidden px-5 max-md:group-data-[view=grid]/landing:min-h-0 max-md:group-data-[view=grid]/landing:items-start max-md:group-data-[view=grid]/landing:px-0 max-md:group-data-[view=grid]/landing:overflow-visible md:min-h-0 md:items-start md:overflow-visible md:px-0",
                      !scatter && TILE_WIDTH,
                      UPPER_ORDER_ON_PHONE[product.slug],
                      product.slug === AFTER_LURKER_TEE_ON_PHONE &&
                        "max-md:group-data-[view=grid]/landing:order-1",
                      scatter &&
                        "md:[transform:translate(var(--sx),var(--sy))_scale(var(--ss))]",
                    )}
                  >
                    {/* Phone only: the product page's own shoot as a full-screen
                vertical backdrop, cropped to the portrait screen, under a
                scrim so the red type reads. A product with no shoot is plain
                ink. */}
                    {backdrop ? (
                      <>
                        <Image
                          src={backdrop}
                          alt=""
                          fill
                          sizes="100vw"
                          priority={index === 0}
                          className="-z-20 object-cover max-md:group-data-[view=grid]/landing:hidden md:hidden"
                        />
                        <span
                          aria-hidden
                          className="absolute inset-0 -z-10 bg-linear-to-b from-ink/30 via-ink/20 to-ink/70 max-md:group-data-[view=grid]/landing:hidden md:hidden"
                        />
                      </>
                    ) : null}
                    {/* Full width, or the flex <li> shrinks it to its title and every
                tile's square comes out a different size, which is what staggers
                the titles down the grid. */}
                    <Reveal delay={index * 0.06} className="w-full">
                      {locked ? (
                        <div
                          aria-disabled
                          className="pointer-events-none flex w-full flex-col items-center gap-4 text-center select-none max-md:group-data-[view=grid]/landing:gap-1.5"
                        >
                          <div
                            data-handoff
                            className="relative aspect-square w-full max-md:w-[78%] max-md:group-data-[view=grid]/landing:w-[88%]"
                          >
                            {product.cutout && locked ? (
                              <MosaicImage
                                src={product.cutout.url}
                                label={`${product.name}, not available right now`}
                                className={getGridScaleClass(product.slug)}
                              />
                            ) : product.cutout ? (
                              <Image
                                src={product.cutout.url}
                                alt={product.cutout.alt || product.name}
                                fill
                                sizes="(min-width: 768px) 22vw, 90vw"
                                className={cn(
                                  "object-contain transition-transform duration-300",
                                  getGridScaleClass(product.slug),
                                )}
                              />
                            ) : null}
                          </div>
                          <span className="max-md:group-data-[view=grid]/landing:sr-only font-display text-2xl leading-none tracking-[0.02em] text-brand-red uppercase transition-[color,opacity] duration-300 md:group-data-[piled=true]/issue:opacity-0 max-md:group-data-[spread=false]/landing:group-data-[view=grid]/landing:opacity-0 group-hover:text-brand-yellow max-md:group-data-[view=grid]/landing:text-sm md:text-2xl lg:text-[30px]">
                            {product.name}
                          </span>
                          {locked ? null : (
                            <span className="max-md:group-data-[view=grid]/landing:sr-only font-display text-lg text-cream/70 transition-opacity duration-300 max-md:group-data-[view=grid]/landing:text-xs md:text-xl md:group-data-[piled=true]/issue:opacity-0 max-md:group-data-[spread=false]/landing:group-data-[view=grid]/landing:opacity-0">
                              {/* Every size gone reads as the price's replacement, not a
                              price on something that cannot be bought. */}
                              {product.waitlist
                                ? `${formatUsd(product.priceCents)} · Waitlist`
                                : product.variants.length > 0 &&
                                    product.variants.every(
                                      (variant) => variant.soldOut,
                                    )
                                  ? "Out of stock"
                                  : formatUsd(product.priceCents)}
                            </span>
                          )}
                        </div>
                      ) : (
                        <HandoffLink
                          href={`/product/${product.slug}`}
                          overlaySlug={product.slug}
                          className="group flex w-full flex-col items-center gap-4 text-center max-md:group-data-[view=grid]/landing:gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-red"
                        >
                          <div
                            data-handoff
                            className="relative aspect-square w-full max-md:w-[78%] max-md:group-data-[view=grid]/landing:w-[88%]"
                          >
                            {product.cutout && locked ? (
                              <MosaicImage
                                src={product.cutout.url}
                                label={`${product.name}, not available right now`}
                                className={getGridScaleClass(product.slug)}
                              />
                            ) : product.cutout ? (
                              <Image
                                src={product.cutout.url}
                                alt={product.cutout.alt || product.name}
                                fill
                                sizes="(min-width: 768px) 22vw, 90vw"
                                className={cn(
                                  "object-contain transition-transform duration-300",
                                  getGridScaleClass(product.slug),
                                )}
                              />
                            ) : null}
                          </div>
                          <span className="max-md:group-data-[view=grid]/landing:sr-only font-display text-2xl leading-none tracking-[0.02em] text-brand-red uppercase transition-[color,opacity] duration-300 md:group-data-[piled=true]/issue:opacity-0 max-md:group-data-[spread=false]/landing:group-data-[view=grid]/landing:opacity-0 group-hover:text-brand-yellow max-md:group-data-[view=grid]/landing:text-sm md:text-2xl lg:text-[30px]">
                            {product.name}
                          </span>
                          {locked ? null : (
                            <span className="max-md:group-data-[view=grid]/landing:sr-only font-display text-lg text-cream/70 transition-opacity duration-300 max-md:group-data-[view=grid]/landing:text-xs md:text-xl md:group-data-[piled=true]/issue:opacity-0 max-md:group-data-[spread=false]/landing:group-data-[view=grid]/landing:opacity-0">
                              {/* Every size gone reads as the price's replacement, not a
                              price on something that cannot be bought. */}
                              {product.waitlist
                                ? `${formatUsd(product.priceCents)} · Waitlist`
                                : product.variants.length > 0 &&
                                    product.variants.every(
                                      (variant) => variant.soldOut,
                                    )
                                  ? "Out of stock"
                                  : formatUsd(product.priceCents)}
                            </span>
                          )}
                        </HandoffLink>
                      )}
                    </Reveal>
                  </li>
                );
              })}
            </IssueGrid>
          </div>
        );
      })}
      {/* After the grids: their effects clear the tiles on mounting, and the
          pile has to be laid after that. */}
      <PhonePile />
    </section>
  );
}
