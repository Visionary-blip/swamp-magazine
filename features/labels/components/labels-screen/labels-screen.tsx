import { stageLabel, stageOf } from "@/features/stork/lib/order-stage";
import { getPurchaseLog } from "@/features/stork/lib/purchases";

import type { LabelOrder } from "../../lib/label-order";
import { LabelMaker } from "../label-maker/label-maker";

export async function LabelsScreen() {
  const log = await getPurchaseLog();

  // Stork's list, cut to what still has to be posted.
  const orders: LabelOrder[] = (log?.purchases ?? []).flatMap((purchase) => {
    const stage = stageOf(purchase.status, purchase.productionStage);
    if (purchase.deliveryMethod !== "shipping") return [];
    if (!stage || stage === "delivered") return [];
    return [
      {
        id: purchase.id,
        name: purchase.customerName ?? "No name",
        address: purchase.shipLines.join("\n"),
        slugs: purchase.items.flatMap((item) => item.slug ?? []),
        summary: purchase.items
          .map((item) => `${item.quantity} × ${item.name} (${item.size})`)
          .join(", "),
        stage: stageLabel[stage],
      },
    ];
  });

  return (
    <main className="min-h-dvh bg-ink px-4 py-6 pb-24 text-brand-red">
      <h1 className="mb-4 font-display text-3xl leading-none">LABEL MAKER</h1>
      {!log ? (
        <p role="alert" className="mb-4 font-body text-xs tracking-widest">
          STORK COULDN&apos;T BE READ. RELOAD TO TRY AGAIN.
        </p>
      ) : orders.length === 0 ? (
        <p className="mb-4 font-body text-xs tracking-widest">
          NOTHING WAITING TO BE POSTED.
        </p>
      ) : null}
      <LabelMaker orders={orders} />
    </main>
  );
}
