// Per-product adjustments to how a cutout is drawn, for the few photographs that
// do not sit like the rest. Literal class names, so Tailwind can see them.

// A cutout that is as big as its neighbours' in its box can still read smaller
// (a dark hoodie's silhouette against the ink ground, say). `scale` draws it a
// size up on the grid tile, and `hover` is that size plus the usual hover growth.
const GRID_SCALE: Record<string, string> = {
  "fc-hoodie": "origin-bottom scale-[1.18] group-hover:scale-[1.24]",
  // The crop top's cutout is trimmed tight, so it fills its tile and reads a
  // size up beside the tees; drawn at 90%, from the centre.
  "croc-crop": "scale-[0.9] group-hover:scale-[0.95]",
  // These two fill the tile's width like the rest but are shorter in it, so
  // they read a size down beside the tees. They grow from the centre, not the
  // bottom: the tees' shapes are centred in their tiles, and growing from the
  // bottom lifts a shirt above its neighbours.
  "triple-croc-tee": "scale-[1.1] group-hover:scale-[1.16]",
  "sleep-shirt": "scale-[1.06] group-hover:scale-[1.12]",
};

export function getGridScaleClass(slug: string): string {
  return GRID_SCALE[slug] ?? "group-hover:scale-105";
}

// A photograph that needs lifting on its own page (the grid shows it as shot) goes
// here, e.g. `brightness-[1.9] saturate-[0.4]` for the first, near-black FC hoodie
// photo. The newer hoodie photo is lit well enough to need none.
const PAGE_EXPOSURE: Record<string, string> = {};

export function getPageExposureClass(slug: string): string {
  return PAGE_EXPOSURE[slug] ?? "";
}

// The same, for a cutout that reads small on its own page: drawn a size up inside
// the box the other products fill. The box itself stays put, so the hand-off from
// the grid lands where it always does.
const PAGE_SCALE: Record<string, string> = {
  "fc-hoodie": "scale-[1.15]",
};

export function getPageScaleClass(slug: string): string {
  return PAGE_SCALE[slug] ?? "";
}

// Where a product's background photograph sits in its frame. The poster is wide
// and most shoots are tall, so the frame shows a band of the photo: a lower
// percentage slides the photo down (more of its top in view). Centred unless
// listed.
const BACKGROUND_POSITION: Record<string, string> = {
  "sleep-shirt": "object-[50%_45%]",
  // A tall shot of two, the seated one's face right where the shirt sits. A
  // wide screen slides up to keep the standing one's head, then zooms from the
  // left edge, which moves the seated face out to the right of the shirt; a
  // phone zooms from the bottom, which lifts that face above it.
  "college-arch":
    "object-[50%_14%] max-md:object-[34%_50%] max-md:origin-bottom max-md:[transform:scale(1.12)] md:origin-[0%_17%] md:[transform:scale(1.3)]",
  // A tall two-person shot: slid up so both heads stay in the wide frame (the
  // taller girl's sits higher, so it is what sets the limit).
  "croc-crop": "object-[50%_21%]",
  // A tall shot with a lot of sky: the two stand in its lower half. The wide
  // frame's position is set by the widest screens, which see the thinnest
  // slice: any lower and the taller model's head is cut off there.
  // A phone shows the whole height, which puts both faces behind the cutout,
  // so there it zooms from the top edge to drop them below the shirt. A wide
  // screen zooms a little too, around the faces: the founder wanted them
  // closer.
  "fc-shirt":
    "object-[50%_52%] max-md:origin-top max-md:[transform:scale(1.55)] md:origin-[50%_30%] md:[transform:scale(1.3)]",
  // A landscape shot with the model right of centre: slid sideways so a narrow
  // phone frame keeps him in view, then zoomed in on his face (the origin is
  // where he sits) because the wide original leaves him small.
  "triple-croc-tee": "object-[68%_50%] origin-[50%_38%] [transform:scale(1.4)]",
};

export function getBackgroundPositionClass(slug: string): string {
  return BACKGROUND_POSITION[slug] ?? "";
}
