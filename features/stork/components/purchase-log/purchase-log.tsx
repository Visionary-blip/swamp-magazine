"use client";

import { useState } from "react";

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
  /** What the COMPLETED search looks through: the buyer and what they bought. */
  searchText: string;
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
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  // Every word, in any order, so "sam croc" finds Sam's Croc Crop.
  const matches = (row: Row) =>
    words.every((word) => row.searchText.toLowerCase().includes(word));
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
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search completed orders by name or product"
              placeholder="Search a name or product"
              className="mt-3 h-10 w-full rounded-full border border-brand-red/70 bg-transparent px-4 font-body text-base text-cream placeholder:text-cream/40 focus-visible:border-brand-yellow focus-visible:outline-none"
            />
            {done.some(matches) ? null : (
              <p
                role="status"
                className="mt-3 font-body text-xs tracking-widest text-cream/60"
              >
                NO MATCHES.
              </p>
            )}
            <ul className={cn(GRID, "mt-3")}>
              {done.filter(matches).map(({ id, row }) => (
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
