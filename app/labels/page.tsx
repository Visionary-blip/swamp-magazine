import { headers } from "next/headers";
import { notFound } from "next/navigation";

import { LabelsScreen } from "@/features/labels";
import { serverEnv } from "@/lib/env/server";

const THIS_COMPUTER = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

// A packing tool for this computer. It has no sign-in and lists buyers'
// addresses, so the deployed site never serves it, and neither does the dev
// server to a phone on the same network (which asks for it by IP or name).
export default async function LabelsPage() {
  if (!serverEnv.isDevelopment) notFound();
  if (!THIS_COMPUTER.test((await headers()).get("host") ?? "")) notFound();

  return <LabelsScreen />;
}
