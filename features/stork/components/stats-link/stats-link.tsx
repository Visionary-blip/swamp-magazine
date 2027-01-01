import Link from "next/link";

/** Phone only: a desktop has the stats on Stork itself. */
export function StatsLink() {
  return (
    <Link
      href="/stork/stats"
      className="flex lg:hidden items-center justify-between rounded-2xl border border-brand-red/70 p-4 font-display text-sm leading-none tracking-[0.1em] text-brand-red transition-colors duration-200 hover:border-brand-yellow hover:text-brand-yellow focus-visible:border-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none"
    >
      STATS
      <span aria-hidden="true">&#8594;</span>
    </Link>
  );
}
