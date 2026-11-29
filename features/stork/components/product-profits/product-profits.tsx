import { formatUsd } from "@/lib/money";

import { moneyColor, type ProductProfit } from "../../lib/profit";

/** What each product costs to make and what it has made. */
export function ProductProfits({ products }: { products: ProductProfit[] }) {
  if (products.length === 0) return null;
  const money = (cents: number | null) =>
    cents === null ? "—" : formatUsd(cents);

  return (
    <details className="group rounded-2xl border border-brand-red/70">
      <summary className="flex cursor-pointer list-none items-center justify-between p-4 font-display text-sm leading-none tracking-[0.1em] hover:text-brand-yellow focus-visible:text-brand-yellow [&::-webkit-details-marker]:hidden">
        PRODUCTS
        <span
          aria-hidden="true"
          className="transition-transform duration-200 group-open:rotate-180"
        >
          &#9662;
        </span>
      </summary>
      <div className="px-4 pb-4">
        <table className="w-full font-body text-xs text-cream tabular-nums">
          <thead className="text-[10px] tracking-widest text-cream/60">
            <tr className="align-bottom">
              <th scope="col" className="pb-2 text-left font-normal">
                PRODUCT
              </th>
              {["COST", "PROFIT EACH", "SOLD", "TOTAL PROFIT"].map((label) => (
                <th
                  key={label}
                  scope="col"
                  className="pb-2 pl-2 text-right font-normal"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.name} className="border-t border-brand-red/30">
                <th scope="row" className="py-1.5 text-left font-normal">
                  {product.name}
                </th>
                <td
                  className={`py-1.5 pl-2 text-right ${moneyColor(-(product.costCents ?? 0))}`}
                >
                  {money(product.costCents)}
                </td>
                <td
                  className={`py-1.5 pl-2 text-right ${moneyColor(product.eachCents ?? 0)}`}
                >
                  {money(product.eachCents)}
                </td>
                <td className="py-1.5 pl-2 text-right">{product.sold}</td>
                <td
                  className={`py-1.5 pl-2 text-right ${moneyColor(product.profitCents ?? 0)}`}
                >
                  {money(product.profitCents)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
