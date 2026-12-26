// Who can appear on a parcel, by the product slug. Taken from the models'
// credits on the site, with one change the founder asked for: the Lurker Tee
// uses David or Mia in place of Joe.
export const PRODUCT_MODELS: Record<string, string[]> = {
  "vamp-tee": ["KIRBY-ANA"],
  "star-shorts": ["MIA", "DAVID"],
  "college-arch": ["ANANYA", "JESSICA"],
  "lurker-tee": ["DAVID", "MIA"],
  "lurker-longsleeve": ["YLVA", "Z"],
  "fc-shirt": ["GARRETT", "CECE"],
  "fc-hoodie": ["NIKITA", "CALDER"],
  "croc-crop": ["FABI", "ADELINE"],
  "dog-tee": ["MIKEY"],
  "triple-croc-tee": ["ASHER"],
  "sleep-shirt": ["BRIANNA", "CONNOR"],
};

export const MODEL_NAMES: string[] = [
  ...new Set(Object.values(PRODUCT_MODELS).flat()),
].sort();

// FNV-1a, scaled to [0, 1).
function fraction(text: string): number {
  let hash = 0x811c9dc5;
  for (const character of text) {
    hash = Math.imul(hash ^ character.charCodeAt(0), 0x01000193);
  }
  return (hash >>> 0) / 0x100000000;
}

/**
 * One model out of everyone who modeled anything in the order and has a photo,
 * or out of every photo when none of them do, so no parcel goes without a face.
 * Each person counts once. The choice is random across orders but fixed by
 * `seed`, so reprinting an order gives the same face.
 */
export function pickModel(
  slugs: string[],
  withPhoto: string[],
  seed: string,
): string | null {
  const modeled = [
    ...new Set(slugs.flatMap((slug) => PRODUCT_MODELS[slug] ?? [])),
  ].filter((name) => withPhoto.includes(name));
  const names = modeled.length > 0 ? modeled : [...new Set(withPhoto)];

  return names[Math.floor(fraction(seed) * names.length)] ?? null;
}

/** A photo saved as "mia.jpg" or "lurker-david-2.png" names its own model. */
export function modelFromFileName(fileName: string): string {
  const stem = `-${fileName.replace(/\.[^.]+$/, "")}-`
    .toUpperCase()
    .replace(/[^A-Z]+/g, "-");

  return MODEL_NAMES.find((name) => stem.includes(`-${name}-`)) ?? "";
}
