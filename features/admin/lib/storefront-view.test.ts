import { describe, expect, it } from "vitest";

import { resolveStorefrontView } from "./storefront-view";

describe("resolveStorefrontView", () => {
  it("shows a visitor the coming-soon page while the site is closed", () => {
    expect(resolveStorefrontView("coming_soon", false)).toEqual({
      mode: "coming_soon",
      previewing: false,
    });
  });

  it("shows an admin the store while the site is closed, marked as a preview", () => {
    expect(resolveStorefrontView("coming_soon", true)).toEqual({
      mode: "live",
      previewing: true,
    });
  });

  it("never marks a live site as a preview", () => {
    expect(resolveStorefrontView("live", true)).toEqual({
      mode: "live",
      previewing: false,
    });
    expect(resolveStorefrontView("live", false)).toEqual({
      mode: "live",
      previewing: false,
    });
  });
});
