import { formatUsd } from "@/lib/money";

/**
 * What the Swamp account owes the founder's own: the shipping labels on every
 * counted order, and the printing screens.
 */
export function TheDebt({
  labelsCents,
  screensCents,
}: {
  labelsCents: number;
  /** Null until the founder has said what they cost. */
  screensCents: number | null;
}) {
  const lines = [
    { label: "SHIPPING LABELS", cents: labelsCents },
    { label: "SCREENS", cents: screensCents },
  ];

  return (
    <details className="group rounded-2xl border border-brand-red/70">
      <summary className="flex cursor-pointer list-none items-center justify-between p-4 font-display text-sm leading-none tracking-[0.1em] hover:text-brand-yellow focus-visible:text-brand-yellow [&::-webkit-details-marker]:hidden">
        THE DEBT
        <span
          aria-hidden="true"
          className="transition-transform duration-200 group-open:rotate-180"
        >
          &#9662;
        </span>
      </summary>
      <dl className="flex flex-col gap-2 px-4 pb-4 font-body text-base text-cream tabular-nums">
        {lines.map((line) => (
          <div key={line.label} className="flex justify-between gap-3">
            <dt>{line.label}</dt>
            <dd>{line.cents === null ? "—" : formatUsd(line.cents)}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-3 border-t border-brand-red/30 pt-2 font-display text-2xl leading-none tracking-[0.03em] text-brand-red">
          <dt>TOTAL</dt>
          <dd>{formatUsd(labelsCents + (screensCents ?? 0))}</dd>
        </div>
      </dl>
      {screensCents === null ? (
        <p className="px-4 pb-4 font-body text-[10px] tracking-widest text-cream/60">
          SCREENS ARE NOT IN THE TOTAL YET.
        </p>
      ) : null}
    </details>
  );
}
