import { beforeEach, describe, expect, it, vi } from "vitest";

import { bootSubscriber } from "./stork-boot-subscriber";

const mocks = vi.hoisted(() => ({
  access: vi.fn(),
  eq: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/stork-pass.server", () => ({ hasStorkAccess: mocks.access }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: () => ({ delete: () => ({ eq: mocks.eq }) }),
  }),
}));

const ID = "3f2b8c1e-9d4a-4e6f-8a1b-2c3d4e5f6a7b";

describe("bootSubscriber", () => {
  beforeEach(() => {
    mocks.access.mockResolvedValue(true);
    mocks.eq.mockReset().mockResolvedValue({ error: null });
  });

  it("deletes the one row with that id", async () => {
    await expect(bootSubscriber(ID)).resolves.toEqual({ status: "success" });
    expect(mocks.eq).toHaveBeenCalledExactlyOnceWith("id", ID);
  });

  it("deletes nothing for a visitor without the password", async () => {
    mocks.access.mockResolvedValue(false);
    await expect(bootSubscriber(ID)).resolves.toMatchObject({
      reason: "not-authorized",
    });
    expect(mocks.eq).not.toHaveBeenCalled();
  });

  it("deletes nothing for something that is not an id", async () => {
    await expect(bootSubscriber("%")).resolves.toMatchObject({
      reason: "invalid-input",
    });
    expect(mocks.eq).not.toHaveBeenCalled();
  });
});
