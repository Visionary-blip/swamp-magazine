import { formatUsd } from "@/lib/money";

import type { ProductProfit } from "../../lib/profit";

/** What each product costs to make and what it has made. */
export function ProductProfits({ products }: { products: ProductProfit[] }) {
  if (products.length === 0) return null;
  const money = (cents: number | null) =>
    cents === null ? "—" : formatUsd(cents);

  return (
    <section className="rounded-2xl border border-brand-red/70 p-4">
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
              <td className="py-1.5 pl-2 text-right">
                {money(product.costCents)}
              </td>
              <td className="py-1.5 pl-2 text-right">
                {money(product.eachCents)}
              </td>
              <td className="py-1.5 pl-2 text-right">{product.sold}</td>
              <td className="py-1.5 pl-2 text-right text-brand-yellow">
                {money(product.profitCents)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
