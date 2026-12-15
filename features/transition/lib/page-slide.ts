// A product page that slides to its neighbour is its own transition, so the
// route veil stands down for it: it would dim the two pages as they move.
let pending = false;

export function setPageSlide(value: boolean): void {
  pending = value;
}

export function pageSlidePending(): boolean {
  return pending;
}
