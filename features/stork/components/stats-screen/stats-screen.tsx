import Link from "next/link";
import { redirect } from "next/navigation";

import { hasStorkAccess } from "@/lib/stork-pass.server";

import { getAddedStates, getStats, getVisitStats } from "../../lib/purchases";
import { addStates, formatDuration } from "../../lib/stats";
import { PopularTable } from "../popular-table/popular-table";
import { StateEntry } from "../state-entry/state-entry";
import { UsMap } from "../us-map/us-map";

const CARD = "flex flex-col gap-3 rounded-2xl border border-brand-red/70 p-4";
const HEADING = "font-display text-sm leading-none tracking-[0.1em]";
const ROW =
  "flex items-baseline justify-between gap-3 font-body text-base text-cream";

function Figure({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className={`${CARD} items-center text-center`}>
      <p className="font-display text-5xl leading-none tabular-nums">{value}</p>
      <p className="font-body text-[10px] tracking-widest text-cream/60">
        {label}
      </p>
    </div>
  );
}

export async function StatsScreen() {
  if (!(await hasStorkAccess())) redirect("/stork");

  const [stats, visits, added] = await Promise.all([
    getStats(),
    getVisitStats(),
    getAddedStates(),
  ]);
  const states = stats ? addStates(stats.states, added ?? {}) : [];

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

        {!stats ? (
          <p role="alert" className="font-body text-xs tracking-widest">
            THE ORDERS COULDN&apos;T BE READ. TRY AGAIN.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            <Figure value={stats.buyers} label="PEOPLE HAVE BOUGHT" />
            <Figure value={stats.shippingBuyers} label="OF THEM SHIP" />
            <Figure value={stats.repeatBuyers} label="CAME BACK" />
          </div>
        )}

        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
          {stats ? (
            <section className={CARD}>
              <h2 className={HEADING}>WHERE PEOPLE BUY</h2>
              <UsMap filled={states.map((state) => state.code)} />
              {added ? (
                <StateEntry added={added} />
              ) : (
                <p className="font-body text-xs tracking-widest text-cream/60">
                  ADDING STATES ISN&apos;T SET UP YET.
                </p>
              )}
              {states.length === 0 ? (
                <p className="font-body text-xs tracking-widest text-cream/60">
                  NO STATES YET.
                </p>
              ) : (
                <ul className="flex flex-col gap-1 lg:grid lg:grid-cols-2 lg:gap-x-8">
                  {states.map((state) => (
                    <li key={state.code} className={ROW}>
                      <span>{state.name}</span>
                      <span className="tabular-nums">{state.buyers}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : null}

          <div className="flex min-w-0 flex-col gap-4 lg:gap-6">
            {stats ? (
              <section className={CARD}>
                <h2 className={HEADING}>MOST POPULAR</h2>
                <PopularTable products={stats.products} sizes={stats.sizes} />
              </section>
            ) : null}

            <section className={CARD}>
              <h2 className={HEADING}>TIME ON THE SITE</h2>
              {!visits ? (
                <p className="font-body text-xs tracking-widest text-cream/60">
                  NOT SET UP YET.
                </p>
              ) : visits.visits === 0 ? (
                <p className="font-body text-xs tracking-widest text-cream/60">
                  NO VISITS RECORDED YET.
                </p>
              ) : (
                <>
                  <p className="font-body text-base text-cream">
                    {formatDuration(visits.averageSitting)} per visit on
                    average, over {visits.visits}{" "}
                    {visits.visits === 1 ? "visit" : "visits"}.
                  </p>
                  <ul className="flex flex-col gap-1">
                    {visits.pages.map((page) => (
                      <li key={page.path} className={ROW}>
                        <span className="min-w-0 break-all">{page.path}</span>
                        <span className="shrink-0 tabular-nums">
                          {formatDuration(page.averageSeconds)} &middot;{" "}
                          {page.visits}
                          &times;
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
