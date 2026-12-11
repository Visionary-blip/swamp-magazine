"use client";

import { useMarkedIds } from "../../lib/use-marked";

/**
 * The log with unfinished orders on top and delivered ones below a line. An
 * order is delivered once its PIECE DELIVERED is tapped (kept on this device) or
 * the order itself is already fulfilled. Each keeps its place in the log's own
 * order within its half.
 */
export function PurchaseLog({
  rows,
}: {
  rows: { id: string; delivered: boolean; row: React.ReactNode }[];
}) {
  const marked = useMarkedIds() ?? [];
  const isDelivered = (row: { id: string; delivered: boolean }) =>
    row.delivered || marked.includes(`${row.id}:delivered`);

  const open = rows.filter((row) => !isDelivered(row));
  const done = rows.filter(isDelivered);

  return (
    <ul className="flex flex-col gap-3">
      {open.map(({ id, row }) => (
        <li key={id} className="contents">
          {row}
        </li>
      ))}
      {open.length > 0 && done.length > 0 ? (
        <li role="separator" className="my-2 border-t border-brand-red/70" />
      ) : null}
      {done.map(({ id, row }) => (
        <li key={id} className="contents">
          {row}
        </li>
      ))}
    </ul>
  );
}
