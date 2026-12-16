import { describe, expect, it } from "vitest";

import { isCountedPath } from "./visit";

describe("isCountedPath", () => {
  it("counts the shop's pages", () => {
    expect(isCountedPath("/")).toBe(true);
    expect(isCountedPath("/product/fc-shirt")).toBe(true);
  });

  it("leaves out the founder's pages and anything odd", () => {
    expect(isCountedPath("/stork/stats")).toBe(false);
    expect(isCountedPath("/admin")).toBe(false);
    expect(isCountedPath("/a?email=x@y.com")).toBe(false);
  });
});
