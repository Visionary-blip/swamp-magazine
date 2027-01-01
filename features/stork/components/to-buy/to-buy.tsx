"use client";

import { dials } from "@/config/dials";

import { toBuyList, type BuyItem } from "../../lib/profit";
import { useMarkedIds } from "../../lib/use-marked";

const LINKS = [
  { label: "DIRECT WHOLESALE APPAREL", href: dials.wholesaleUrl },
  {
    label: "STICKERS",
    href: "https://stickerapp.com/stickers/die-cut-stickers",
  },
];

/**
 * Opens to every piece not yet tapped ACQUIRED, with the suppliers' links.
 * Silent until the browser has read the taps.
 */
export function ToBuy({ items }: { items: BuyItem[] }) {
  const marked = useMarkedIds();
  if (!marked) return null;

  const { lines, pieces } = toBuyList(items, marked);

  return (
    <details className="group rounded-2xl border border-brand-red/70">
      <summary className="flex cursor-pointer list-none items-center justify-between p-4 font-display text-sm leading-none tracking-[0.1em] text-brand-red hover:text-brand-yellow focus-visible:text-brand-yellow [&::-webkit-details-marker]:hidden">
        TO BUY ({pieces})
        <span
          aria-hidden="true"
          className="transition-transform duration-200 group-open:rotate-180"
        >
          &#9662;
        </span>
      </summary>
      <div className="flex flex-col gap-3 px-4 pb-4">
        {lines.length === 0 ? (
          <p className="font-body text-base text-cream">Nothing to buy.</p>
        ) : (
          <ul className="flex flex-col gap-1 font-body text-base text-cream">
            {lines.map((line) => (
              <li key={`${line.name}/${line.size}`}>
                {line.quantity} &times; {line.name} ({line.size})
              </li>
            ))}
          </ul>
        )}
        {LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-display text-sm leading-none tracking-[0.1em] text-brand-red underline underline-offset-4 hover:text-brand-yellow focus-visible:text-brand-yellow"
          >
            {link.label} &#8599;
          </a>
        ))}
      </div>
    </details>
  );
}
