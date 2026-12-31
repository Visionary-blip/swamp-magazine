/** The way back to the products. While the shop is closed "/" is the locked
 * door, so the grid is at "/display". */
export function shopHref(viewOnly: boolean): string {
  return viewOnly ? "/display#products" : "/#products";
}
