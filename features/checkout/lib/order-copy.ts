import type { CreateCheckoutSessionResult } from "@/actions/create-checkout-session";

// The order block's words live here, apart from the markup, so the founder can
// review the voice without reading a component. What this replaces is the
// right-hand column of his order mockups -- PLEASE VENMO $20 / @lalo-farro /
// SUBMIT -- same terse uppercase register, Stripe instead of Venmo (D2).
// LIFTED lines came off the mockups; INVENTED lines did not exist anywhere and
// need his sign-off before P3 closes.

export type OrderErrorReason = Extract<
  CreateCheckoutSessionResult,
  { status: "error" }
>["reason"];

// Derived from the frozen E<->F contract on purpose: if Lane E ever adds a
// reason, this record stops compiling instead of the form silently swallowing
// a failure the buyer never sees.
export const orderErrorLines: Record<OrderErrorReason, string> = {
  // INVENTED -- shaped after the subscribe form's "THAT EMAIL DOESN'T LOOK RIGHT".
  "invalid-input": "THAT ORDER DIDN'T LOOK RIGHT. PICK A SIZE AND TRY AGAIN",
  // INVENTED.
  "not-found": "CAN'T FIND THAT ONE ANYMORE",
  // INVENTED.
  "sold-out": "THAT SIZE IS GONE. PICK ANOTHER",
  // INVENTED -- the founder asked for "we have reached order capacity".
  "at-capacity": "ORDERS ARE CLOSED FOR RIGHT NOW",
  // INVENTED -- named in the P3 brief; the quiet state when keys aren't live yet.
  "stripe-unconfigured": "ORDERS OPEN SOON",
  // LIFTED from actions/subscribe's failure map, already shipped in P1.
  "server-error": "SOMETHING BROKE. TRY AGAIN",
};

export const orderCopy = {
  /** LIFTED -- the mockups' last line, verbatim. It sits on the card step now
   * rather than on the size step: with the fields on our own page, SUBMIT is
   * finally the act that actually sends the order, which is what the mockup
   * means by it. Founder's to confirm. */
  submit: "SUBMIT",
  /** INVENTED -- the founder's own wording ("place order") for the act that
   * carries a buyer from the size row to the card fields. The card step still
   * ends in SUBMIT, so this is where the order begins, not where it is sent. */
  next: "ORDER",
  /** The founder's words, 2026-12-31: in place of the button that pays, while
   * the shop is closed. */
  unavailable: "currently unavailable",
  /** LIFTED from the P1 subscribe form's pending state, for one pending voice. */
  submitPending: "SENDING...",
  /** INVENTED -- screen-reader name for the "+" button, which is a bare plus
   * on the page: it files the garment in the cart and returns to the grid. */
  addToCart: "ADD TO CART AND CHOOSE ANOTHER",
  /** INVENTED -- the cart page when nothing is in it. */
  cartEmpty: "YOUR CART IS EMPTY",
  /** INVENTED -- the way out of an empty cart. */
  shopTheGrid: "SHOP",
  /** INVENTED -- the cart button while the cart is empty: this garment starts it. */
  makeCart: "MAKE CART",
  /** INVENTED -- the cart button once the cart has something in it. */
  addToCartLabel: "ADD TO CART",
  /** INVENTED -- the way back to the size row from the card step. */
  changeSize: "CHANGE SIZE",
  /** INVENTED -- heads the payment chooser. The mockups pay by Venmo and so
   * never needed to name the act. */
  payWith: "PAY WITH",
  /** INVENTED -- the chooser's third option. Apple Pay and Google Pay draw
   * their own marks and cannot be relabelled; this is the only one we name. */
  payWithCard: "CARD",
  /** INVENTED -- reopens the chooser after a method has been picked. */
  changePayment: "CHANGE PAYMENT METHOD",
  /** LIFTED -- the mockups' first field, verbatim. */
  name: "NAME",
  /** INVENTED -- a shipping address outside the 48 states and DC. */
  continentalOnly: "WE ONLY SHIP WITHIN THE CONTINENTAL UNITED STATES",
  /** INVENTED -- shown when SUBMIT is pressed with the name still blank. */
  nameMissing: "WE NEED A NAME FOR THE ORDER",
  /** INVENTED -- the mockups collect NAME/PHONE/ADDRESS but never an email;
   * Stripe needs one to send the receipt. */
  email: "EMAIL",
  /** LIFTED from the coming-soon form's headline -- the founder's own words for
   * the newsletter button under the payment fields. */
  pulse: "I WANT MY FINGER ON THE PULSE",
  /** INVENTED -- the opt-in disclosure under that button, same terms as the
   * coming-soon form. */
  pulseDisclosure: "UPDATES ON DROPS + YOUR ORDERS. CANCEL ANY TIME.",
  /** INVENTED -- pressed before an email has been entered above. */
  pulseNeedsEmail: "ADD YOUR EMAIL ABOVE FIRST",
  /** INVENTED -- the newsletter address did not validate. */
  pulseBadEmail: "THAT EMAIL DOESN'T LOOK RIGHT",
  /** LIFTED from the subscribe form's failure map. */
  pulseFailed: "SOMETHING BROKE. TRY AGAIN",
  /** INVENTED -- after signing up. */
  pulseDone: "YOU'RE ON THE LIST",
  /** INVENTED -- shown while Stripe.js is still building the card fields. */
  paymentLoading: "ONE SECOND...",
  /** INVENTED -- last resort when a confirm fails with nothing quotable. Stripe's
   * own message is preferred whenever there is one; see `paymentErrorLine`. */
  paymentFailed: "THAT PAYMENT DIDN'T GO THROUGH. TRY AGAIN",
  /** INVENTED -- the card step could not be built at all. */
  paymentUnavailable: "CHECKOUT ISN'T ANSWERING. TRY AGAIN",
  /** INVENTED -- labels the size row. The mockups let the row stand unlabelled
   * because it sat directly under the garment; Direction A's panel puts it in a
   * column of other choices, where an unlabelled row of letters is a riddle. */
  size: "SIZE",
  /** INVENTED -- the nudge the static mockups had no need for. */
  pickSize: "PICK A SIZE",
  /** The founder's words, for a waitlist garment. */
  waitlist: "WAITLIST",
  /** The founder's words, under the circles. */
  waitlistCount: (filled: number, slots: number) =>
    `${filled}/${slots} WAITLIST SLOTS FILLED FOR THIS DROP`,
  /** INVENTED -- the signup under a full waitlist. */
  waitlistJoin: "JOIN WAITLIST",
  waitlistDone: "YOU'RE ON THE WAITLIST",
  waitlistDisclosure: "WE'LL ONLY EMAIL YOU ABOUT THIS PIECE.",
  /** INVENTED -- when every size is gone. */
  soldOut: "SOLD OUT",
  /** INVENTED -- delivery choice (D2 pickup/ship) is absent from the mockups. */
  pickup: "PICKUP",
  /** INVENTED. */
  shipping: "SHIP",
  /** INVENTED -- pickup's price, spelled rather than "$0". */
  free: "FREE",
  /** INVENTED -- the mockups state one number ("PLEASE VENMO $20"), not a total. */
  total: "TOTAL",
} as const;

/** Names the garment that ran out, so the buyer is not left guessing which of
 * several things in the cart was dropped. */
export function soldOutLine(name: string, size: string): string {
  return `${name.toUpperCase()} ${size} IS GONE`;
}

/**
 * The mockups price in whole dollars ("PLEASE VENMO $20"), so cents only show
 * up when a price actually carries them -- a $22.50 SKU must not read "$22".
 */
export function formatUsd(cents: number): string {
  const dollars = cents / 100;
  return Number.isInteger(dollars) ? `$${dollars}` : `$${dollars.toFixed(2)}`;
}

/**
 * Stripe writes genuinely useful failures ("Your card number is incomplete"),
 * and throwing them away for one house-voice line would leave a buyer guessing
 * which field is wrong. Uppercasing keeps the register without losing the
 * diagnosis; only a blank message falls back to our own words.
 */
export function paymentErrorLine(message: string | undefined | null): string {
  const trimmed = message?.trim();
  return trimmed ? trimmed.toUpperCase() : orderCopy.paymentFailed;
}
