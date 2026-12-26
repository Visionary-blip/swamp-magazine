import { deliveryLabel, statusLabel } from "@/features/admin/lib/order-status";
import { formatUsd } from "@/lib/money";

import { stageOf } from "../../lib/order-stage";
import {
  formatProfit,
  moneyColor,
  SLEEP_SHIRT,
  type OrderProfit,
} from "../../lib/profit";
import type { Purchase } from "../../lib/purchases";
import { OrderItem } from "../order-item/order-item";
import { ParcelButtons } from "../parcel-buttons/parcel-buttons";
import { StageButtons } from "../stage-buttons/stage-buttons";

/** What one order made; a shipped one also shows its label and what is left. */
function OrderNet({ profit }: { profit: OrderProfit }) {
  const { netCents, labelCents } = profit;
  const after = netCents - labelCents;

  return (
    <div className="ml-auto flex shrink-0 items-baseline gap-3 font-display leading-none tracking-[0.03em] tabular-nums">
      <p className={`text-2xl ${moneyColor(netCents)}`}>
        {formatProfit(netCents)}
      </p>
      {labelCents > 0 ? (
        <>
          <p className={`text-base ${moneyColor(-labelCents)}`}>
            {formatProfit(-labelCents)}
          </p>
          <p className={`text-2xl ${moneyColor(after, "text-brand-teal")}`}>
            {formatProfit(after)}
          </p>
        </>
      ) : null}
    </div>
  );
}

/** One bar of the log: who bought what, and how far along it is. */
export function PurchaseRow({
  purchase,
  profit,
}: {
  purchase: Purchase;
  /** Absent for an order that made nothing: test-mode, refunded, canceled. */
  profit?: OrderProfit;
}) {
  const stage = stageOf(purchase.status, purchase.productionStage);
  const ships = purchase.deliveryMethod === "shipping";

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-brand-red/70 p-4 group-data-[done]/log:border-brand-green">
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
            <p className="min-w-0 font-display text-2xl leading-none tracking-[0.03em] break-words group-data-[done]/log:text-brand-green">
              {purchase.customerName?.toUpperCase() ?? "NO NAME"}
            </p>
            {ships ? <ParcelButtons orderId={purchase.id} /> : null}
          </div>
          {profit ? <OrderNet profit={profit} /> : null}
        </div>
        {profit?.uncosted ? (
          <p className="font-body text-[10px] tracking-widest text-cream/60 group-data-[done]/log:text-brand-green/70">
            PROFIT IS MISSING A COST.
          </p>
        ) : null}
        {purchase.items.map((item) => (
          <OrderItem
            key={item.id}
            id={item.id}
            tone={item.slug === SLEEP_SHIRT ? "blue" : "green"}
          >
            {item.quantity} &times; {item.name} ({item.size})
          </OrderItem>
        ))}
        <p className="font-body text-[10px] tracking-widest text-cream/60 group-data-[done]/log:text-brand-green/70">
          {purchase.createdAt.slice(0, 10)} &middot;{" "}
          {deliveryLabel[purchase.deliveryMethod]} &middot;{" "}
          {purchase.amountCents === null
            ? "—"
            : formatUsd(purchase.amountCents)}
        </p>
        {purchase.customerEmail ? (
          <a
            href={`mailto:${purchase.customerEmail}`}
            className="font-body text-xs break-all text-cream/80 underline underline-offset-2 group-data-[done]/log:text-brand-green"
          >
            {purchase.customerEmail}
          </a>
        ) : null}
        {purchase.shipTo ? (
          <p className="font-body text-xs text-cream/80 group-data-[done]/log:text-brand-green">
            {purchase.shipTo}
          </p>
        ) : null}
      </div>
      {stage ? (
        <StageButtons orderId={purchase.id} ships={ships} />
      ) : (
        <p className="rounded-full border border-brand-red/40 px-3 py-2 font-display text-xs leading-none tracking-[0.1em] text-brand-red/70">
          {statusLabel[purchase.status]}
        </p>
      )}
    </div>
  );
}
