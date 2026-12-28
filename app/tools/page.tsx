import type { Metadata } from "next";

import { ToolsScreen } from "@/features/tools";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "TOOLS — SWAMP MAGAZINE",
  robots: { index: false, follow: false },
};

export default async function ToolsPage({ searchParams }: PageProps<"/tools">) {
  // Set when a Google round trip came back refused or broken.
  const { denied } = await searchParams;

  return <ToolsScreen denied={typeof denied === "string" ? denied : null} />;
}
