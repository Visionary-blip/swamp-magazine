import type { Metadata } from "next";

import { PolicyScreen, termsCopy } from "@/features/storefront";

export const metadata: Metadata = {
  title: "TERMS — SWAMP MAGAZINE",
};

// Like "/" this route has no site-mode gate: it leaks nothing about an unreleased
// drop, and a footer link that redirects to the storefront reads as broken.
export default function TermsPage() {
  return (
    <PolicyScreen
      title="TERMS"
      updated={termsCopy.updated}
      sections={termsCopy.sections}
      email={termsCopy.email}
    />
  );
}
