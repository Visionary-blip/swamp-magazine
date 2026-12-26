import { toLabelAddress } from "../../lib/label";
import { getOrder } from "../../lib/orders";
import { LabelMaker } from "../label-maker/label-maker";

/** With no order id this is a blank label to type into. */
export async function AdminLabelsScreen({ orderId }: { orderId?: string }) {
  const order = orderId ? await getOrder(orderId) : null;

  return (
    <div className="flex flex-col gap-4">
      {orderId && !order ? (
        <p role="alert" className="font-body text-xs tracking-widest">
          THAT ORDER DID NOT LOAD. TYPE THE ADDRESS IN.
        </p>
      ) : null}
      <LabelMaker
        initialTo={order ? toLabelAddress(order) : ""}
        bought={order?.items
          .map(
            (item) => `${item.quantity} × ${item.productName} (${item.size})`,
          )
          .join(", ")}
      />
    </div>
  );
}
