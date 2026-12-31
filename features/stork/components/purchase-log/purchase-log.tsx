"use client";

import { cn } from "@/lib/utils";

import { allReady } from "../../lib/marked-items";
import { useMarkedIds } from "../../lib/use-marked";

const GRID =
  "flex flex-col gap-3 lg:grid lg:grid-cols-3 lg:items-start xl:grid-cols-4";

type Row = {
  id: string;
  delivered: boolean;
  /** The items still to be worked on; empty for an order with none to do. */
  itemIds: string[];
  row: React.ReactNode;
};

function Divider({ label, tone }: { label: string; tone: string }) {
  return (
    <li
      role="separator"
      className={`col-span-full my-4 flex items-center gap-4 font-display text-4xl leading-none tracking-[0.03em] ${tone}`}
    >
      <span aria-hidden="true" className="h-0.5 flex-1 bg-current" />
      {label}
      <span aria-hidden="true" className="h-0.5 flex-1 bg-current" />
    </li>
  );
}

/**
 * The log with unfinished orders on top, then those whose every piece is
 * acquired and printed below a READY divider, then delivered ones folded into a
 * COMPLETED drop-down, which turns their lines green (through the `done` attribute
 * their rows' styles key on). An order is delivered once its ORDER DELIVERED is
 * tapped (kept on this device) or the order itself is already fulfilled. Each
 * keeps its place in the log's own order within its section.
 */
export function PurchaseLog({ rows }: { rows: Row[] }) {
  const marked = useMarkedIds() ?? [];
  const isDelivered = (row: Row) =>
    row.delivered || marked.includes(`${row.id}:delivered`);
  const isReady = (row: Row) => allReady(marked, row.itemIds);

  const done = rows.filter(isDelivered);
  const unfinished = rows.filter((row) => !isDelivered(row));
  const open = unfinished.filter((row) => !isReady(row));
  const ready = unfinished.filter(isReady);

  return (
    <ul className={GRID}>
      {open.map(({ id, row }) => (
        <li key={id} className="group/log contents">
          {row}
        </li>
      ))}
      {ready.length > 0 ? (
        <Divider label="READY" tone="text-brand-yellow" />
      ) : null}
      {ready.map(({ id, row }) => (
        <li key={id} className="group/log contents">
          {row}
        </li>
      ))}
      {done.length > 0 ? (
        <li className="col-span-full">
          <details className="group/folder">
            <summary className="flex cursor-pointer list-none items-center justify-between rounded-2xl border border-brand-green p-4 font-display text-2xl leading-none tracking-[0.05em] text-brand-green hover:text-brand-yellow focus-visible:text-brand-yellow focus-visible:outline-none [&::-webkit-details-marker]:hidden">
              COMPLETED ({done.length})
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-open/folder:rotate-180"
              >
                &#9662;
              </span>
            </summary>
            <ul className={cn(GRID, "mt-3")}>
              {done.map(({ id, row }) => (
                <li key={id} data-done="" className="group/log contents">
                  {row}
                </li>
              ))}
            </ul>
          </details>
        </li>
      ) : null}
    </ul>
  );
}
