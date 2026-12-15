import type { Metadata } from "next";

import { PolicyScreen, privacyCopy } from "@/features/storefront";

export const metadata: Metadata = {
  title: "PRIVACY — SWAMP MAGAZINE",
};

// Like "/" this route has no site-mode gate: it leaks nothing about an unreleased
// drop, and a footer link that redirects to the storefront reads as broken.
export default function PrivacyPage() {
  return (
    <PolicyScreen
      title="PRIVACY"
      updated={privacyCopy.updated}
      sections={privacyCopy.sections}
      email={privacyCopy.email}
    />
  );
}
