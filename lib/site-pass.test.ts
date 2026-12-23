import { describe, expect, it } from "vitest";

import { passToken, passwordMatches } from "./site-pass";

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
