import { describe, expect, it } from "vitest";

import {
  isPageLoad,
  isShoppingPath,
  passToken,
  passwordMatches,
} from "./site-pass";

describe("passwordMatches", () => {
  it("accepts the password however it was typed", () => {
    expect(passwordMatches("delightful", "delightful")).toBe(true);
    expect(passwordMatches("  Delightful ", "delightful")).toBe(true);
  });

  it("refuses anything else", () => {
    expect(passwordMatches("delight", "delightful")).toBe(false);
    expect(passwordMatches("", "delightful")).toBe(false);
  });
});

describe("passToken", () => {
  it("follows the password and the secret", () => {
    const token = passToken("delightful", "secret");
    expect(token).toBe(passToken("delightful", "secret"));
    expect(token).not.toBe(passToken("other", "secret"));
    expect(token).not.toBe(passToken("delightful", "other"));
  });
});

describe("isPageLoad", () => {
  it("is true for a reload or a typed address", () => {
    expect(isPageLoad(new Headers({ "sec-fetch-dest": "document" }))).toBe(
      true,
    );
    expect(isPageLoad(new Headers({ accept: "text/html,*/*" }))).toBe(true);
  });

  it("is false for the app's own fetches", () => {
    const fetched = new Headers({ "sec-fetch-dest": "empty", accept: "*/*" });
    expect(isPageLoad(fetched)).toBe(false);
  });
});

describe("isShoppingPath", () => {
  it("is the product, add-ons and cart pages", () => {
    for (const path of ["/product/dog-tee", "/add-ons", "/checkout"]) {
      expect(isShoppingPath(path)).toBe(true);
    }
    for (const path of ["/", "/display", "/order/confirmed", "/stork"]) {
      expect(isShoppingPath(path)).toBe(false);
    }
  });
});
