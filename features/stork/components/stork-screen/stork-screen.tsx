import { signOutStork } from "@/actions/stork-sign-out";
import { dials } from "@/config/dials";
import { hasStorkAccess } from "@/lib/stork-pass.server";

import { stageOf } from "../../lib/order-stage";
import { TheDebt } from "../the-debt/the-debt";
import { StatsPanel } from "../stats-panel/stats-panel";
import { StorkPassword } from "../stork-password/stork-password";
import { getProfit, getPurchaseLog } from "../../lib/purchases";
import { ProfitFigures } from "../profit-figures/profit-figures";
import { PurchaseLog } from "../purchase-log/purchase-log";
import { PurchaseRow } from "../purchase-row/purchase-row";
import { WholesaleAlert } from "../wholesale-alert/wholesale-alert";
import { WholesaleList } from "../wholesale-list/wholesale-list";
import { WholesaleMeter } from "../wholesale-meter/wholesale-meter";
import { StatsLink } from "../stats-link/stats-link";
import { PulseLink } from "../pulse-link/pulse-link";
import { ToBuy } from "../to-buy/to-buy";
import { RefreshOnReturn } from "../refresh-on-return/refresh-on-return";

// Stork is one page: locked it is the password box, open it is the log.
export async function StorkScreen() {
  if (!(await hasStorkAccess())) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-ink px-4 py-16 text-brand-red">
        <h1 className="font-display text-[clamp(3rem,16vw,6rem)] leading-[0.95] tracking-[0.03em]">
          STORK
        </h1>
        <StorkPassword />
      </main>
    );
  }

  // Read only after the check above: the log is every buyer's name and address.
  const [log, profit] = await Promise.all([getPurchaseLog(), getProfit()]);

  return (
    // The wrapper carries the dark background to the edges of a wide window.
    // Inside it: one column on a phone; on a desktop the figures and tools run
    // across the top and the orders sit several across below them.
    <div className="min-h-dvh bg-ink">
      <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-4 px-4 py-6 pb-16 text-brand-red lg:max-w-[100rem] lg:gap-6 lg:px-8">
        <RefreshOnReturn />
        <div className="flex flex-col gap-4">
          <header className="flex items-start justify-between gap-4">
            <div className="flex flex-col items-start gap-3">
              <h1 className="font-display text-5xl leading-none tracking-[0.03em]">
                STORK
              </h1>
              <form action={signOutStork}>
                <button
                  type="submit"
                  className="h-8 px-4 text-sm rounded-full border border-brand-red/70 bg-ink/80 font-display leading-none tracking-[0.1em] text-brand-red transition-colors duration-200 hover:border-brand-yellow hover:text-brand-yellow focus-visible:border-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none"
                >
                  SIGN OUT
                </button>
              </form>
            </div>
            <ProfitFigures profit={profit} />
          </header>

          {profit ? (
            <WholesaleMeter
              wholesaleItems={profit.wholesaleItems}
              sleepItems={profit.sleepItems}
            />
          ) : null}
          {profit ? <WholesaleAlert toOrder={profit.toOrder} /> : null}

          <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:*:flex-1">
            <StatsLink />
            <PulseLink />
            {log ? (
              <ToBuy
                items={log.purchases.flatMap((purchase) => {
                  // Only a paid order with nothing bought for it yet.
                  const stage = stageOf(
                    purchase.status,
                    purchase.productionStage,
                  );
                  return stage === "to_do"
                    ? purchase.items.map((item) => ({
                        orderId: purchase.id,
                        itemId: item.id,
                        name: item.name,
                        size: item.size,
                        pieces: item.quantity,
                      }))
                    : [];
                })}
              />
            ) : null}
            {profit ? <WholesaleList items={profit.wholesaleItems} /> : null}
            {profit ? (
              <TheDebt
                labelsCents={profit.netCents - profit.netShippedCents}
                screensCents={dials.screenCostCents}
              />
            ) : null}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          {!log ? (
            <p role="alert" className="font-body text-xs tracking-widest">
              THE LOG COULDN&apos;T BE READ. TRY AGAIN.
            </p>
          ) : (
            <>
              {log.purchases.length === 0 ? (
                <p className="font-body text-xs tracking-widest">
                  NO PURCHASES YET.
                </p>
              ) : (
                <PurchaseLog
                  below={<StatsPanel />}
                  rows={log.purchases.map((purchase) => ({
                    id: purchase.id,
                    delivered:
                      stageOf(purchase.status, purchase.productionStage) ===
                      "delivered",
                    itemIds: stageOf(purchase.status, purchase.productionStage)
                      ? purchase.items.map((item) => item.id)
                      : [],
                    name: purchase.customerName ?? "",
                    createdAt: purchase.createdAt,
                    searchText: [
                      purchase.customerName ?? "",
                      ...purchase.items.map((item) => item.name),
                    ].join(" "),
                    row: (
                      <PurchaseRow
                        purchase={purchase}
                        profit={profit?.orders[purchase.id]}
                      />
                    ),
                  }))}
                />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
