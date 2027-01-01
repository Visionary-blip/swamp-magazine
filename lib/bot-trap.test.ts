import { describe, expect, it } from "vitest";

import { dials } from "@/config/dials";

import { ELAPSED_FIELD, judgeSubmission, TRAP_FIELD } from "./bot-trap";

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

const slow = String(dials.signupMinFillMs);

describe("judgeSubmission", () => {
  it("passes a person who took their time and left the trap empty", () => {
    expect(
      judgeSubmission(form({ [ELAPSED_FIELD]: slow, [TRAP_FIELD]: "" })),
    ).toBe("person");
  });

  it("catches a filled trap, however slow", () => {
    expect(
      judgeSubmission(form({ [ELAPSED_FIELD]: slow, [TRAP_FIELD]: "x" })),
    ).toBe("trapped");
  });

  it.each([
    ["sent at once", { [ELAPSED_FIELD]: "40" }],
    ["sent without the page's script", {}],
    ["sent with junk for a time", { [ELAPSED_FIELD]: "soon" }],
  ])("holds back a form %s", (_case, fields) => {
    expect(judgeSubmission(form(fields))).toBe("too-fast");
  });
});
