import { beforeEach, describe, expect, it, vi } from "vitest";

import { cryToTown } from "./stork-town-crier";

// A stand-in list and mailer: nothing here reaches a real inbox.
const mocks = vi.hoisted(() => ({
  access: vi.fn(),
  send: vi.fn(),
  rows: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/stork-pass.server", () => ({ hasStorkAccess: mocks.access }));
vi.mock("@/lib/env/server", () => ({
  serverEnv: { resendApiKey: "test", resendFrom: "from@example.test" },
}));
vi.mock("resend", () => ({
  Resend: class {
    batch = { send: mocks.send };
  },
}));
vi.mock("@/lib/supabase/admin", () => {
  const query = {
    select: () => query,
    is: () => query,
    eq: () => query,
    order: () => query,
    range: () => mocks.rows(),
  };
  return { createAdminClient: () => ({ from: () => query }) };
});

const ID = "3f2b8c1e-9d4a-4e6f-8a1b-2c3d4e5f6a7b";

describe("cryToTown", () => {
  beforeEach(() => {
    mocks.access.mockResolvedValue(true);
    mocks.send.mockReset().mockResolvedValue({ error: null });
    mocks.rows.mockReset().mockResolvedValue({
      data: [
        { id: "one", email: "one@example.test" },
        { id: "two", email: "two@example.test" },
      ],
      error: null,
    });
  });

  it("sends each person their own copy and unsubscribe link", async () => {
    await expect(cryToTown(ID, "News", "Hear ye")).resolves.toMatchObject({
      status: "success",
      recipients: 2,
    });
    const [messages, options] = mocks.send.mock.calls[0];
    expect(messages.map((m: { to: string }) => m.to)).toEqual([
      "one@example.test",
      "two@example.test",
    ]);
    expect(messages[1].headers["List-Unsubscribe"]).toContain("id=two");
    expect(messages[0].subject).toBe("News");
    expect(options).toEqual({ idempotencyKey: `${ID}:0` });
  });

  it("sends nothing for a visitor without the password", async () => {
    mocks.access.mockResolvedValue(false);
    await expect(cryToTown(ID, "News", "Hear ye")).resolves.toMatchObject({
      reason: "not-authorized",
    });
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("sends nothing when the box is blank", async () => {
    await expect(cryToTown(ID, "News", "  \n ")).resolves.toMatchObject({
      reason: "invalid-input",
    });
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it.each(["  ", "two\nlines"])(
    "sends nothing with the subject %j",
    async (subject) => {
      await expect(cryToTown(ID, subject, "Hear ye")).resolves.toMatchObject({
        reason: "invalid-input",
      });
      expect(mocks.send).not.toHaveBeenCalled();
    },
  );

  it("says so when the mailer refuses", async () => {
    mocks.send.mockResolvedValue({ error: { message: "no" } });
    await expect(cryToTown(ID, "News", "Hear ye")).resolves.toMatchObject({
      reason: "send-failed",
    });
  });
});
