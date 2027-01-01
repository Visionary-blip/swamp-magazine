import { createHmac, timingSafeEqual } from "node:crypto";

// The closed site's password. Pure, so the comparison is testable; the cookie
// side is in site-pass.server.ts.

export const SITE_PASS_COOKIE = "swamp-pass";

/** Whether the browser is loading a whole page (a reload, a typed address), as
 * opposed to the app fetching the next view inside the page already open. */
export function isPageLoad(headers: Headers): boolean {
  return (
    headers.get("sec-fetch-dest") === "document" ||
    // Older browsers send no sec-fetch headers, but do ask for HTML.
    (headers.get("accept")?.includes("text/html") ?? false)
  );
}

/** The pages a buyer shops on: a product, the add-ons, the cart. */
export function isShoppingPath(pathname: string): boolean {
  return /^\/(product\/|add-ons$|checkout$)/.test(pathname);
}

function digest(value: string): Buffer {
  return createHmac("sha256", "site-pass-compare").update(value).digest();
}

/** Compares in constant time, after hashing, so length does not leak either. */
export function passwordMatches(input: string, password: string): boolean {
  return timingSafeEqual(digest(input.trim().toLowerCase()), digest(password));
}

/** What the browser keeps once the password was right: signed with a secret the
 * visitor never sees, so it cannot be made up, and void if the password changes. */
export function passToken(password: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(`site-pass:${password}`)
    .digest("hex");
}
