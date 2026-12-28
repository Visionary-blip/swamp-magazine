import type { Metadata } from "next";

import { ToolsScreen } from "@/features/tools";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "TOOLS — SWAMP MAGAZINE",
  robots: { index: false, follow: false },
};

export default function ToolsPage() {
  return <ToolsScreen />;
}
