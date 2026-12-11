"use client";

import { useMarkedIds } from "../../lib/use-marked";

/**
 * The log with unfinished orders on top and delivered ones below a COMPLETED
 * divider, which turns their lines green (through the `done` attribute their
 * rows' styles key on). An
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
        <li key={id} className="group/log contents">
          {row}
        </li>
      ))}
      {open.length > 0 && done.length > 0 ? (
        <li
          role="separator"
          className="my-4 flex items-center gap-4 font-display text-4xl leading-none tracking-[0.03em] text-brand-green"
        >
          <span aria-hidden="true" className="h-0.5 flex-1 bg-brand-green" />
          COMPLETED
          <span aria-hidden="true" className="h-0.5 flex-1 bg-brand-green" />
        </li>
      ) : null}
      {done.map(({ id, row }) => (
        <li key={id} data-done="" className="group/log contents">
          {row}
        </li>
      ))}
    </ul>
  );
}
