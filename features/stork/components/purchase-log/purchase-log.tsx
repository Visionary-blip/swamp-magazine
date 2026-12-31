"use client";

import { allReady } from "../../lib/marked-items";
import { useMarkedIds } from "../../lib/use-marked";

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
 * acquired and printed below a READY divider, then delivered ones below a
 * COMPLETED divider, which turns their lines green (through the `done` attribute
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
    <ul className="flex flex-col gap-3 lg:grid lg:grid-cols-3 lg:items-start xl:grid-cols-4">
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
      {unfinished.length > 0 && done.length > 0 ? (
        <Divider label="COMPLETED" tone="text-brand-green" />
      ) : null}
      {done.map(({ id, row }) => (
        <li key={id} data-done="" className="group/log contents">
          {row}
        </li>
      ))}
    </ul>
  );
}
