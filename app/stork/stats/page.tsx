import type { Metadata } from "next";

import { StatsScreen } from "@/features/stork";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Stork",
  robots: { index: false, follow: false },
};

export default function StorkStatsPage() {
  return <StatsScreen />;
}
