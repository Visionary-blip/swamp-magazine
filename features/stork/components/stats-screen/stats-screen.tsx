import Link from "next/link";
import { redirect } from "next/navigation";

import { hasStorkAccess } from "@/lib/stork-pass.server";

import { StatsPanel } from "../stats-panel/stats-panel";

export async function StatsScreen() {
  if (!(await hasStorkAccess())) redirect("/stork");

  return (
    // One column on a phone. On a desktop the map takes the left half, and the
    // tables stack beside it.
    <div className="min-h-dvh bg-ink">
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-6 pb-16 text-brand-red lg:max-w-[100rem] lg:gap-6 lg:px-8">
        <header className="flex items-end justify-between gap-4">
          <h1 className="font-display text-5xl leading-none tracking-[0.03em]">
            STATS
          </h1>
          <Link
            href="/stork"
            className="font-display text-[1.3125rem] leading-none tracking-[0.1em] hover:text-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none"
          >
            BACK
          </Link>
        </header>

        <StatsPanel />
      </main>
    </div>
  );
}
