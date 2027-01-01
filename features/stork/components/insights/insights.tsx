import type { Insights } from "../../lib/insights";

const CARD = "flex flex-col gap-3 rounded-2xl border border-brand-red/70 p-4";
const HEADING = "font-display text-sm leading-none tracking-[0.1em]";
const NOTE = "font-body text-xs tracking-widest text-cream/60";
const ROW =
  "flex items-baseline justify-between gap-3 font-body text-base text-cream";

function Rows({ rows }: { rows: { label: string; value: React.ReactNode }[] }) {
  return (
    <ul className="flex flex-col gap-1">
      {rows.map((row) => (
        <li key={row.label} className={ROW}>
          <span>{row.label}</span>
          <span className="shrink-0 tabular-nums">{row.value}</span>
        </li>
      ))}
    </ul>
  );
}

/** What the orders say about what buyers want. */
export function InsightCards({ insights }: { insights: Insights }) {
  const { unpaid, days, times, basket, together, delivery } = insights;

  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
      <section className={CARD}>
        <h2 className={HEADING}>STARTED CHECKOUT, DIDN&apos;T PAY</h2>
        <p className={NOTE}>
          {unpaid.checkouts} CHECKOUTS. SOME MAY BE YOU TRYING THE SITE.
        </p>
        <Rows
          rows={unpaid.products.map((product) => ({
            label: product.name,
            value: `${product.checkouts} unpaid · ${product.sold} sold`,
          }))}
        />
      </section>

      <section className={CARD}>
        <h2 className={HEADING}>WHEN PEOPLE ORDER</h2>
        <ul className="flex justify-between gap-1 text-center font-body text-cream tabular-nums">
          {days.map((day) => (
            <li key={day.label} className="flex flex-1 flex-col gap-1">
              <span className="text-[10px] tracking-widest text-cream/60">
                {day.label.toUpperCase()}
              </span>
              <span className="text-base">{day.orders}</span>
            </li>
          ))}
        </ul>
        <Rows
          rows={times.map((time) => ({
            label: time.label,
            value: time.orders,
          }))}
        />
        <p className={NOTE}>PAID ORDERS, EASTERN TIME.</p>
      </section>

      <section className={CARD}>
        <h2 className={HEADING}>HOW MUCH PER ORDER</h2>
        <Rows
          rows={basket.map((size) => ({
            label: size.label,
            value: size.orders,
          }))}
        />
        <h2 className={HEADING}>BOUGHT TOGETHER</h2>
        {together.length === 0 ? (
          <p className={NOTE}>NOTHING YET.</p>
        ) : (
          <Rows
            rows={together.map((pair) => ({
              label: pair.names.join(" + "),
              value: pair.orders,
            }))}
          />
        )}
      </section>

      <section className={CARD}>
        <h2 className={HEADING}>SHIP OR PICKUP</h2>
        <p className="font-body text-base text-cream">
          {delivery.shipped} orders ship, {delivery.pickup} pick up.
        </p>
        <Rows
          rows={delivery.products.map((product) => ({
            label: product.name,
            value: `${product.shipped} ship · ${product.pickup} pickup`,
          }))}
        />
      </section>
    </div>
  );
}
