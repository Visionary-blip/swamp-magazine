// The dial registry (PLAN.md par.3 / DESIGN.md par.5), defined once. Every tunable
// product number lives here with its provisional default -- changing one is
// config, not surgery, and copy interpolates from these values rather than
// hardcoding them. None of these defaults is a ratified product decision.

export const dials = {
  /**
   * The quickest a person could fill in the coming-soon signup form, in
   * milliseconds; anything sent sooner is asked to try again (lib/bot-trap.ts).
   * Provisional.
   */
  signupMinFillMs: 2000,

  /**
   * Flat shipping rate in cents, charged when delivery_method is "shipping".
   * Founder's call: raised from $5 on 2026-12-27. Read it through
   * `shippingRateCents` (lib/checkout/shipping.ts), which applies the discount.
   */
  shippingFlatRateCents: 800,

  /**
   * The cheaper shipping rate, and the order total (items and add-ons, before
   * shipping) it takes more than to get it. Exactly $75 pays the full rate.
   * Founder's call, 2026-12-27.
   */
  shippingReducedRateCents: 500,
  shippingReducedOverCents: 7500,

  /**
   * Price in cents of the lighter add-on. It lives in code (lib/checkout/
   * code-add-ons.ts), not in the products table, so it has no stock count and
   * is never sold out. Founder's call; $5 is a placeholder.
   */
  lighterPriceCents: 500,

  /**
   * Price in cents of each of the three square add-ons (red, green, blue). A
   * stand-in matching the lighter's, set 2026-12-27 until the founder says what
   * they are and what they cost.
   */
  squarePriceCents: 500,

  /**
   * The Sleep Shirt's two-pack: the price in cents of two of the same shirt
   * bought together (a single one is its product price, $15). Every pair in an
   * order gets it; an odd one out pays the single price. Founder's call, 2026-11-17.
   */
  sleepShirtTwoPackCents: 2500,

  /**
   * Where Stork's wholesale button goes: the supplier the blanks are bought from
   * before they are printed. Founder's link, 2026-12-05.
   */
  wholesaleUrl: "https://www.directwholesaleapparel.com/",

  /**
   * Products the founder does not buy blanks for from the wholesaler, by slug:
   * Stork leaves their pieces out of the "pieces to order" count. Every other
   * garment is ordered online from Direct Wholesale Apparel. Founder's call,
   * 2026-12-08.
   */
  notBoughtWholesaleSlugs: ["sleep-shirt", "fc-hoodie"],

  /**
   * How many pieces waiting to be ordered from the wholesaler make Stork show
   * its alert. Founder's call, 2026-12-08.
   */
  wholesaleOrderThreshold: 10,

  /**
   * How many Sleep Shirts waiting to be bought fill Stork's second meter, and
   * send the founder to Michael's. Founder's call, 2026-12-08.
   */
  michaelsOrderThreshold: 5,

  /**
   * What each garment costs the founder to make, in cents, keyed by product
   * slug. Stork takes it off gross to get net, per unit sold. A slug missing
   * here (vamp-tee, lighter: no cost given yet) counts as
   * costing nothing, and Stork says so under the figures. Founder's numbers,
   * 2026-11-28; croc-crop and lurker-longsleeve corrected 2026-12-08; triple-croc-tee added 2026-12-17 (the FC shirt's plus a dollar). Applied to past orders too: changing one re-prices history.
   */
  itemCostCents: {
    "fc-shirt": 800,
    "lurker-tee": 800,
    "fc-hoodie": 2400,
    "croc-crop": 700,
    "lurker-longsleeve": 800,
    "college-arch": 700,
    "dog-tee": 700,
    "star-shorts": 1600,
    "sleep-shirt": 400,
    "triple-croc-tee": 900,
  },

  /**
   * What a shipping label costs the founder, in cents, on every shipped order:
   * Stork takes it off what that order nets. Apart from the shipping rates,
   * which are what the buyer pays. Founder's number, 2026-12-28; it replaced
   * $8.20.
   */
  shippingLabelCents: 721,

  /**
   * Orders whose label cost something else, in cents, keyed by order id, used in
   * place of `shippingLabelCents`. Founder's numbers, 2026-12-31.
   */
  shippingLabelCentsByOrder: {
    "0e234f89-5a22-4054-b005-6562b6dc532c": 664,
    "08ba6bae-cba4-4e2f-b358-10f02ba29b83": 1040,
    "adeced03-4f59-40c9-8981-4968f394bd02": 683,
  },

  /**
   * Every order placed up to this moment is finished: Stork reads a paid one as
   * handed over, whatever the database says. The founder called everything done
   * on 2026-12-31. Move it forward to close out another batch.
   */
  storkCompletedThrough: "2026-12-31T21:40:52Z",

  /**
   * What the printing screens cost the founder out of pocket, in cents, all
   * together, their shipping included. Stork's THE DEBT adds it to the labels.
   * Founder's number, 2026-12-31. Null hides it from the total.
   */
  screenCostCents: 8800 as number | null,

  /**
   * What Stripe keeps of each card payment: a share of the amount paid plus a
   * fixed fee. Stork takes it off net. Stripe's standard US card rate, assumed
   * 2026-12-26 rather than read from the account: international and some other
   * payments cost more.
   */
  stripeFeeRate: 0.029,
  stripeFeeFixedCents: 30,

  /**
   * Whether the shop is locked: "/" shows the door and the password, "/display"
   * shows the clothes, and carts fill as usual but nothing can be bought. Every order
   * path follows it (the cart page has no button to pay, and the checkout actions
   * refuse), so a lock cannot be got around by a saved link.
   * Locked at the founder's request, 2026-12-20; set to false to open again.
   */
  storeLocked: true,

  /**
   * Whether the lighter is offered on the add-ons page. It is switched off while
   * the founder works on it; its price, picture and server-side pricing are all
   * kept, so setting this to true brings it back as it was.
   */
  lighterVisible: false,

  /**
   * Whether NEXT on a product page goes to the add-ons page and then the cart
   * page to pay (the founder's call, 2026-12-27). False brings back paying on
   * the product page itself, which is also where the ex-model button lives.
   */
  addOnsStep: true,

  /**
   * Whether the landing's product grid is scattered, each tile nudged off its cell
   * by its own fixed offset (features/storefront/lib/scatter.ts), after the
   * floating grid on skylrk.com. Desktop only; a phone keeps its one-at-a-time
   * feed. Set to false for the plain, even grid as it was.
   */
  scatterProducts: false,

  /**
   * Whether the EX-MODEL order is on: a former model places the order they built
   * without paying (the "I'M AN EX-MODEL" button on the card step, and the server
   * action behind it, actions/create-ex-model-order.ts). Off while the founder
   * rethinks it; the code is all still there, so turning this on brings it back.
   * The action refuses while it is off too, since the button hiding alone would
   * leave a free-order call open to anyone.
   */
  exModelOrdersEnabled: false,
  /**
   * Whether the Botched size (B: the XL with ripped hems, cut to the customer's
   * height) is on offer. Paused at the founder's request on 2026-11-19; the code,
   * the pop-up and the order-line format are all still there, so turning this on
   * brings it back. The server refuses a B line while it is off, so a cart saved
   * before the pause cannot slip one through.
   */
  botchedEnabled: false,

  /**
   * Whether the site-wide music player (features/audio-player) is mounted. It
   * is switched off while the founder works on it; everything built for it is
   * kept, so setting this to true brings it back as it was.
   */
  musicPlayerVisible: false,

  /**
   * The range of the "B" (Botched) size's height picker, in whole feet. The
   * founder only wants a rough idea of the customer's height, so the wheel runs
   * from the shortest to the tallest he expects to be asked to fit.
   */
  botchedMinFeet: 4,
  botchedMaxFeet: 7,

  /**
   * Oversell policy: stock is checked at checkout-session creation; if a
   * webhook race oversells anyway, the remedy is refund + apologize (real
   * reservation is overkill at this scale). Implemented in P3.
   */
  oversellPolicy: "refund_and_apologize" as const,

  /**
   * Garments sold as a waitlist: `slots` per website opening. Openings that
   * started before `filledForOpeningsBefore` are already full -- the founder
   * filled both Triple Croc spots himself (2026-12-14).
   */
  waitlists: {
    "triple-croc-tee": {
      slots: 2,
      filledForOpeningsBefore: "2026-12-22T00:00:00-05:00",
    },
  },

  /**
   * How long an ordering window stays open, from the drop time. Pieces are made
   * to order, so the window is the batch. It closes early at `orderCapacity`.
   */
  orderWindowDays: 7,

  /**
   * Paid orders in one window after which the storefront closes itself. The
   * founder can only fulfil so many by hand per drop.
   * Counts orders (not garments) in paid / fulfilled / picked_up; refunded and
   * canceled ones free their slot. Checked when a session is created, so a few
   * buyers already mid-payment at the 20th can still land a 21st -- acceptable
   * at this scale, same spirit as `oversellPolicy`.
   */
  orderCapacity: 20,

  /**
   * SMS sends stay off until A2P 10DLC registration clears (D4). The subscribe
   * form collects phone + consent from day one either way.
   */
  smsEnabled: false,

  /**
   * Manual Venmo path (O2-C) was offered and not selected -- launch is
   * Stripe-only (D2). Kept as a dial in case the founder asks later.
   */
  venmoEnabled: false,

  /**
   * VA sales tax is a business question for the founder, outside the codebase;
   * ships off (DESIGN.md par.5).
   */
  stripeTaxEnabled: false,

  /**
   * Recipients per Resend batch call in the drop announcement (P5). 100 is
   * Resend's hard ceiling for `batch.send`, not a preference -- lower it only
   * to make a send gentler on a shared account.
   */
  announcementBatchSize: 100,

  /**
   * Pause between announcement batches, in milliseconds. Resend's default
   * account limit is 2 requests/second; ~600 ms keeps a long send under it even
   * when a call returns instantly, at the cost of ~6 s per 1000 subscribers.
   */
  announcementBatchPauseMs: 600,

  /**
   * Longest edge, in pixels, of an image uploaded through the admin's slot
   * manager. BD-6's ceiling: everything reaching a page is a resized WebP, and
   * the founder's masters are 3-5 MB phone photos that would kill LCP raw.
   * Matches the seed script's constant -- change both together.
   */
  slotImageMaxDimensionPx: 2000,

  /**
   * WebP quality for those uploads. 82 is the seed's setting; below ~75 the
   * cutouts band visibly against the cream background.
   */
  slotImageWebpQuality: 82,

  /**
   * Largest file the slot uploader accepts, in bytes. Generous enough for a
   * phone master (3-5 MB) with headroom, small enough that a mis-picked video
   * fails fast instead of occupying a server action for a minute.
   */
  slotImageMaxUploadBytes: 20 * 1024 * 1024,

  /**
   * Largest selfie the "I want to model" form accepts, in bytes. Phone
   * selfies run 2-5 MB; this stays under the server-action body limit that
   * next.config derives from `slotImageMaxUploadBytes`.
   */
  modelSelfieMaxUploadBytes: 10 * 1024 * 1024,

  /**
   * Largest piece of work a creative can attach on the "get me involved" form,
   * in bytes. Same ceiling as the selfie, under the server-action body limit.
   */
  creativeWorkMaxUploadBytes: 10 * 1024 * 1024,

  /**
   * Canonical public origin (swampmagazine.com, purchased per DESIGN.md par.2).
   * Deliberately not env-driven: absolute URLs are needed where no request
   * exists to derive a host from -- unsubscribe links inside email, the
   * sitemap, OG tags -- and app code never reads `process.env`. DNS is not
   * pointed here yet (P5 cutover); this is the one line to change if the
   * founder lands on a different domain.
   */
  canonicalSiteUrl: "https://swampmagazine.com",

  /**
   * Instagram handles, without the "@": the founder's personal account and the
   * magazine's. Confirmed by Zach 2026-09-21, replacing the placeholders this
   * shipped with. The footer links straight at instagram.com/<handle> from
   * every page, so a wrong handle is a dead link sitewide -- change them here
   * and nowhere else.
   *
   * The footer labels these LALO FARRO and SWAMP MAGAZINE rather than showing
   * the handles: `gemstone_harry` does not read as a person's name, and the
   * footer is the one place a reader is scanning for who rather than what.
   */
  instagramFounderHandle: "gemstone_harry",
  instagramMagazineHandle: "swamp_magazine",

  /**
   * Where the footer's CONTACT page points its mailto. PLACEHOLDER: no inbox
   * has been set up on the domain, and mail to an address whose MX does not
   * exist bounces without telling the sender anything useful.
   */
  contactEmail: "hello@swampmagazine.com",

  /**
   * The phone landing's one-product-per-screen view and the button at the top
   * that switches to it from the grid. The button appears once the opening pile
   * has been spread into the grid. Was switched off for part of 2026-11-27.
   */
  phoneSingleProductFeed: true,

  /**
   * How big the label maker prints a parcel sheet, against its full size. The
   * paper stays the same. It shrinks a dropped carrier label and its barcode
   * too, so check one scans before mailing.
   */
  labelSheetScale: 0.75,
} as const;
