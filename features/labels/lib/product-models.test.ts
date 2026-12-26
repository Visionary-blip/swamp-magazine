import { describe, expect, it } from "vitest";

import { modelFromFileName, pickModel, PRODUCT_MODELS } from "./product-models";

const everyone = ["DAVID", "MIA", "YLVA", "ASHER", "KIRBY-ANA", "Z"];
const seeds = Array.from({ length: 200 }, (_, index) => `order-${index}`);

function picksFor(slugs: string[], withPhoto = everyone) {
  return new Set(seeds.map((seed) => pickModel(slugs, withPhoto, seed)));
}

describe("pickModel", () => {
  it("never puts Joe on a Lurker Tee", () => {
    expect(PRODUCT_MODELS["lurker-tee"]).toEqual(["DAVID", "MIA"]);
  });

  it("chooses across every product in the order", () => {
    expect(picksFor(["lurker-tee", "triple-croc-tee"])).toEqual(
      new Set(["DAVID", "MIA", "ASHER"]),
    );
  });

  it("gives an order the same model every time", () => {
    expect(pickModel(["lurker-tee"], everyone, "a")).toBe(
      pickModel(["lurker-tee"], everyone, "a"),
    );
  });

  it("skips models with no photo", () => {
    expect(picksFor(["star-shorts"], ["MIA"])).toEqual(new Set(["MIA"]));
  });

  it("falls back to any photo when the order's models have none", () => {
    expect(picksFor(["dog-tee"])).toEqual(new Set(everyone));
    expect(pickModel(["dog-tee"], [], "a")).toBeNull();
  });
});

describe("modelFromFileName", () => {
  it("reads a name out of the file name", () => {
    expect(modelFromFileName("lurker-david 2.png")).toBe("DAVID");
    expect(modelFromFileName("Kirby-Ana.jpg")).toBe("KIRBY-ANA");
    expect(modelFromFileName("z.webp")).toBe("Z");
  });

  it("leaves an unnamed file for the founder", () => {
    expect(modelFromFileName("IMG_4021.jpg")).toBe("");
    expect(modelFromFileName("zach.jpg")).toBe("");
  });
});
