import { describe, expect, it } from "vitest";

import { parseMarked, toggleBought, toggleMarked } from "./marked-items";

describe("parseMarked", () => {
  it("reads a stored list", () => {
    expect(parseMarked('["a","b"]')).toEqual(["a", "b"]);
  });

  it("starts empty with nothing, junk or the wrong shape stored", () => {
    expect(parseMarked(null)).toEqual([]);
    expect(parseMarked("not json")).toEqual([]);
    expect(parseMarked('{"a":1}')).toEqual([]);
  });

  it("drops entries that are not ids", () => {
    expect(parseMarked('["a",1,null]')).toEqual(["a"]);
  });
});

describe("toggleMarked", () => {
  it("marks an item, and unmarks it on the second tap", () => {
    const once = toggleMarked(["a"], "b");
    expect(once).toEqual(["a", "b"]);
    expect(toggleMarked(once, "b")).toEqual(["a"]);
  });
});

describe("toggleBought", () => {
  it("checks an item off, tapped or not, and takes it back", () => {
    expect(toggleBought(["a", "b"], "a")).toEqual(["b", "bought:a"]);
    expect(toggleBought([], "a")).toEqual(["bought:a"]);
    expect(toggleBought(["bought:a"], "a")).toEqual([]);
  });

  it("is undone by tapping the item, which leaves it tapped", () => {
    expect(toggleMarked(["bought:a"], "a")).toEqual(["a"]);
  });
});
