import type { Stats } from "../../lib/stats";

const HEAD =
  "py-1 font-display text-xs font-normal leading-none tracking-[0.1em] text-brand-red";
const CELL = "py-1.5 text-center tabular-nums";

/** The leaderboard: each product's pieces in every size, then all together. */
export function PopularTable({
  products,
  sizes,
}: Pick<Stats, "products" | "sizes">) {
  const all = sizes.reduce((sum, size) => sum + size.pieces, 0);

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse font-body text-sm text-cream">
        <thead>
          <tr className="border-b border-brand-red/70">
            <th scope="col" className={`${HEAD} text-left`}>
              PRODUCT
            </th>
            {sizes.map(({ size }) => (
              <th key={size} scope="col" className={`${HEAD} px-1`}>
                {size}
              </th>
            ))}
            <th scope="col" className={`${HEAD} pl-2 text-right`}>
              TOTAL
            </th>
          </tr>
        </thead>
        <tbody>
          {products.map((product, index) => (
            <tr key={product.name} className="border-b border-brand-red/25">
              <th scope="row" className="py-1.5 pr-2 text-left font-normal">
                {index + 1}. {product.name}
              </th>
              {sizes.map(({ size }) => (
                <td key={size} className={CELL}>
                  {product.sizes[size] ?? (
                    <span className="text-cream/30">&ndash;</span>
                  )}
                </td>
              ))}
              <td className={`${CELL} pl-2 text-right`}>{product.pieces}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="text-brand-red">
            <th scope="row" className={`${HEAD} text-left`}>
              ALL
            </th>
            {sizes.map(({ size, pieces }) => (
              <td key={size} className={CELL}>
                {pieces}
              </td>
            ))}
            <td className={`${CELL} pl-2 text-right`}>{all}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
