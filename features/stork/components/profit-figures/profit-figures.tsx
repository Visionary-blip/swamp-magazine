import { formatUsd } from "@/lib/money";

import type { Profit } from "../../lib/profit";

/** Stork's top right corner. `null` when the read failed, never a false $0. */
export function ProfitFigures({ profit }: { profit: Profit | null }) {
  const figures = [
    { label: "GROSS", cents: profit?.grossCents },
    { label: "NET", cents: profit?.netCents },
  ];

  return (
    <div className="flex min-w-0 flex-col items-end gap-2 text-right">
      <dl className="flex flex-wrap justify-end gap-x-5 gap-y-3">
        {figures.map(({ label, cents }) => (
          <div key={label} className="flex flex-col items-end gap-1">
            <dt className="font-body text-[10px] leading-none tracking-widest text-cream/60">
              + {label}
            </dt>
            <dd className="font-display text-[2.8125rem] leading-none tracking-[0.03em] text-brand-yellow tabular-nums">
              {cents === undefined
                ? "—"
                : `${cents < 0 ? "" : "+"}${formatUsd(cents)}`}
            </dd>
          </div>
        ))}
      </dl>
      {profit && profit.uncosted.length > 0 ? (
        <p className="max-w-48 font-body text-[10px] tracking-widest text-cream/60">
          NET IS MISSING A COST FOR {profit.uncosted.join(", ").toUpperCase()}.
        </p>
      ) : null}
    </div>
  );
}
