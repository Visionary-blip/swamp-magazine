import { formatUsd } from "@/lib/money";
import { cn } from "@/lib/utils";

import { formatProfit, moneyColor, type Profit } from "../../lib/profit";

/** Stork's top right corner. `null` when the read failed, never a false $0. */
export function ProfitFigures({ profit }: { profit: Profit | null }) {
  const figures = [
    { label: "GROSS", cents: profit?.grossCents, color: "text-brand-green" },
    { label: "NET", cents: profit?.netCents, color: "text-brand-green-light" },
    {
      label: "NET AFTER SHIPPING",
      cents: profit?.netShippedCents,
      color: "text-brand-teal",
      // On a line of its own, except across a desktop.
      ownLine: true,
    },
  ];

  return (
    <div className="flex min-w-0 flex-col items-end gap-2 text-right">
      <dl className="flex flex-wrap justify-end gap-x-5 gap-y-3">
        {figures.map(({ label, cents, color, ownLine }) => (
          <div
            key={label}
            className={cn(
              "flex flex-col items-end gap-1",
              ownLine && "basis-full lg:basis-auto",
            )}
          >
            <dt className="font-body text-[10px] leading-none tracking-widest text-cream/60">
              + {label}
            </dt>
            <dd
              className={cn(
                "font-display text-[2.8125rem] leading-none tracking-[0.03em] tabular-nums",
                moneyColor(cents ?? 0, color),
              )}
            >
              {cents === undefined ? "—" : formatProfit(cents)}
            </dd>
          </div>
        ))}
      </dl>
      {profit && profit.stripeFeeCents > 0 ? (
        <p className="font-body text-[10px] tracking-widest text-cream/60">
          NET IS AFTER {formatUsd(profit.stripeFeeCents)} IN STRIPE FEES.
        </p>
      ) : null}
      {profit && profit.uncosted.length > 0 ? (
        <p className="max-w-48 font-body text-[10px] tracking-widest text-cream/60">
          NET IS MISSING A COST FOR {profit.uncosted.join(", ").toUpperCase()}.
        </p>
      ) : null}
    </div>
  );
}
