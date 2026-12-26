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
      // The one that counts, so it is bigger.
      big: true,
    },
  ];

  return (
    <div className="ml-auto flex min-w-0 flex-col items-end gap-2 text-right">
      <dl className="flex flex-wrap items-end justify-end gap-x-3 gap-y-3 sm:gap-x-4">
        {figures.map(({ label, cents, color, big }) => (
          <div key={label} className="flex flex-col items-end gap-1">
            <dt className="font-body text-[10px] leading-none tracking-widest text-cream/60">
              + {label}
            </dt>
            <dd
              className={cn(
                "font-display leading-none tracking-[0.03em] tabular-nums",
                // Small enough on a phone for all three to share a line.
                big
                  ? "text-[2.25rem] sm:text-[2.75rem]"
                  : "text-[1.625rem] sm:text-[2rem]",
                moneyColor(cents ?? 0, color),
              )}
            >
              {cents === undefined ? "—" : formatProfit(cents)}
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
