import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { resolveAdminAccess } from "@/features/admin";
import { toolsPath } from "@/features/admin/lib/admin-routes";
import { LabelsScreen } from "@/features/labels";
import { serverEnv } from "@/lib/env/server";

const THIS_COMPUTER = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

export const dynamic = "force-dynamic";

// A packing tool that lists buyers' addresses, so it takes the same sign-in as
// Stork. The dev server on this computer is the one place without it: not a
// phone on the same network, which asks for it by IP or name.
export default async function LabelsPage() {
  const local =
    serverEnv.isDevelopment &&
    THIS_COMPUTER.test((await headers()).get("host") ?? "");
  if (!local && (await resolveAdminAccess()).status !== "ok") {
    redirect(toolsPath);
  }

  return <LabelsScreen />;
}
