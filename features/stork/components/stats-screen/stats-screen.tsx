import Link from "next/link";
import { redirect } from "next/navigation";

import { resolveAdminAccess } from "@/features/admin";

import { getStats, getVisitStats } from "../../lib/purchases";
import { formatDuration } from "../../lib/stats";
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
  const access = await resolveAdminAccess();
  if (access.status !== "ok") redirect("/stork");

  const [stats, visits] = await Promise.all([getStats(), getVisitStats()]);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-4 bg-ink px-4 py-6 pb-16 text-brand-red">
      <header className="flex items-end justify-between gap-4">
        <h1 className="font-display text-5xl leading-none tracking-[0.03em]">
          STATS
        </h1>
        <Link
          href="/stork"
          className="font-display text-sm leading-none tracking-[0.1em] hover:text-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none"
        >
          BACK
        </Link>
      </header>

      {!stats ? (
        <p role="alert" className="font-body text-xs tracking-widest">
          THE ORDERS COULDN&apos;T BE READ. TRY AGAIN.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3">
            <Figure value={stats.buyers} label="PEOPLE HAVE BOUGHT" />
            <Figure value={stats.shippingBuyers} label="OF THEM SHIP" />
            <Figure value={stats.repeatBuyers} label="CAME BACK" />
          </div>

          <section className={CARD}>
            <h2 className={HEADING}>WHERE IT SHIPS</h2>
            <UsMap filled={stats.states.map((state) => state.code)} />
            {stats.states.length === 0 ? (
              <p className="font-body text-xs tracking-widest text-cream/60">
                NOTHING SHIPPED YET.
              </p>
            ) : (
              <ul className="flex flex-col gap-1">
                {stats.states.map((state) => (
                  <li key={state.code} className={ROW}>
                    <span>{state.name}</span>
                    <span className="tabular-nums">{state.buyers}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={CARD}>
            <h2 className={HEADING}>MOST POPULAR</h2>
            <ol className="flex flex-col gap-1">
              {stats.products.map((product, index) => (
                <li key={product.name} className={ROW}>
                  <span>
                    {index + 1}. {product.name}
                  </span>
                  <span className="tabular-nums">{product.pieces} bought</span>
                </li>
              ))}
            </ol>
          </section>

          <section className={CARD}>
            <h2 className={HEADING}>SIZES</h2>
            <ul className="flex flex-col gap-1">
              {stats.sizes.map((size) => (
                <li key={size.size} className={ROW}>
                  <span>{size.size}</span>
                  <span className="tabular-nums">{size.pieces} bought</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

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
              {formatDuration(visits.averageSitting)} per visit on average, over{" "}
              {visits.visits} {visits.visits === 1 ? "visit" : "visits"}.
            </p>
            <ul className="flex flex-col gap-1">
              {visits.pages.map((page) => (
                <li key={page.path} className={ROW}>
                  <span className="min-w-0 break-all">{page.path}</span>
                  <span className="shrink-0 tabular-nums">
                    {formatDuration(page.averageSeconds)} &middot; {page.visits}
                    &times;
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </main>
  );
}
