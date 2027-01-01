import type { Metadata } from "next";

import { PulseScreen } from "@/features/stork";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Stork",
  robots: { index: false, follow: false },
};

export default function StorkPulsePage() {
  return <PulseScreen />;
}
